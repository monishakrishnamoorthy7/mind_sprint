"""
Agricultural Loan Credit Score Prediction Model
Using Random Forest Regressor with comprehensive feature engineering
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib
import json
from datetime import datetime

print("=" * 60)
print("🌾 AGRICULTURAL LOAN CREDIT SCORE MODEL TRAINING")
print("=" * 60)

# Load data
print("\n📊 Loading training data...")
df = pd.read_csv('agricultural_loan_data.csv')
print(f"✅ Loaded {len(df)} samples")
print(f"Features: {list(df.columns)}")

# Separate features and target
X = df.drop('credit_score', axis=1)
y = df['credit_score']

print(f"\n📈 Target variable statistics:")
print(f"   Mean: {y.mean():.2f}")
print(f"   Std: {y.std():.2f}")
print(f"   Min: {y.min():.2f}")
print(f"   Max: {y.max():.2f}")

# Feature Engineering
print("\n🔧 Performing feature engineering...")

# 1. Encode categorical features
label_encoders = {}
categorical_features = ['crop_type', 'irrigation_type']

for feature in categorical_features:
    le = LabelEncoder()
    X[feature + '_encoded'] = le.fit_transform(X[feature])
    label_encoders[feature] = le
    print(f"   ✅ Encoded {feature}: {len(le.classes_)} categories")

# 2. Create derived features
X['land_productivity'] = X['average_yield'] / (X['land_size'] + 1)  # Yield per acre
X['loan_experience'] = X['past_loan_count'] / (X['past_loan_count'] + 1)  # Normalized
X['emi_reliability'] = np.where(X['emi_delay_days'] == 0, 1, 
                                 1 / (1 + X['emi_delay_days'] / 30))
X['soil_irrigation_score'] = X['soil_health_index'] * X['irrigation_type_encoded'] / 10
X['weather_soil_risk'] = X['weather_risk_index'] * (100 - X['soil_health_index']) / 100
X['overall_farm_health'] = (X['soil_health_index'] + (100 - X['weather_risk_index'])) / 2

print(f"   ✅ Created 6 derived features")

# 3. Select features for training
feature_columns = [
    'land_size', 'soil_health_index', 'past_loan_count', 'emi_delay_days',
    'average_yield', 'weather_risk_index',
    'crop_type_encoded', 'irrigation_type_encoded',
    'land_productivity', 'loan_experience', 'emi_reliability',
    'soil_irrigation_score', 'weather_soil_risk', 'overall_farm_health'
]

X_features = X[feature_columns]

print(f"\n📋 Final feature set: {len(feature_columns)} features")
for i, feat in enumerate(feature_columns, 1):
    print(f"   {i}. {feat}")

# Scale features
print("\n⚖️  Scaling features...")
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_features)
print("   ✅ Features standardized")

# Split data
print("\n✂️  Splitting data...")
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.2, random_state=42
)
print(f"   Training set: {len(X_train)} samples")
print(f"   Test set: {len(X_test)} samples")

# Train Random Forest Regressor
print("\n🌲 Training Random Forest Regressor...")
print("   Hyperparameters:")
rf_model = RandomForestRegressor(
    n_estimators=200,
    max_depth=20,
    min_samples_split=5,
    min_samples_leaf=2,
    max_features='sqrt',
    random_state=42,
    n_jobs=-1,
    verbose=0
)
print(f"   - n_estimators: {rf_model.n_estimators}")
print(f"   - max_depth: {rf_model.max_depth}")
print(f"   - min_samples_split: {rf_model.min_samples_split}")

rf_model.fit(X_train, y_train)
print("   ✅ Model trained successfully!")

# Evaluate model
print("\n📊 MODEL EVALUATION")
print("-" * 60)

# Training predictions
y_train_pred = rf_model.predict(X_train)
train_mae = mean_absolute_error(y_train, y_train_pred)
train_rmse = np.sqrt(mean_squared_error(y_train, y_train_pred))
train_r2 = r2_score(y_train, y_train_pred)

print("Training Set Metrics:")
print(f"   MAE:  {train_mae:.2f} points")
print(f"   RMSE: {train_rmse:.2f} points")
print(f"   R²:   {train_r2:.4f}")

# Test predictions
y_test_pred = rf_model.predict(X_test)
test_mae = mean_absolute_error(y_test, y_test_pred)
test_rmse = np.sqrt(mean_squared_error(y_test, y_test_pred))
test_r2 = r2_score(y_test, y_test_pred)

print("\nTest Set Metrics:")
print(f"   MAE:  {test_mae:.2f} points")
print(f"   RMSE: {test_rmse:.2f} points")
print(f"   R²:   {test_r2:.4f}")

# Feature importance
print("\n🔍 Feature Importance (Top 10):")
feature_importance = pd.DataFrame({
    'feature': feature_columns,
    'importance': rf_model.feature_importances_
}).sort_values('importance', ascending=False)

for idx, row in feature_importance.head(10).iterrows():
    print(f"   {row['feature']:.<30} {row['importance']:.4f}")

# Prediction accuracy by risk category
print("\n📈 Prediction Accuracy by Risk Category:")
test_predictions_df = pd.DataFrame({
    'actual': y_test,
    'predicted': y_test_pred
})

def get_risk_level(score):
    if score >= 700:
        return 'Low Risk'
    elif score >= 600:
        return 'Medium Risk'
    else:
        return 'High Risk'

test_predictions_df['actual_risk'] = test_predictions_df['actual'].apply(get_risk_level)
test_predictions_df['predicted_risk'] = test_predictions_df['predicted'].apply(get_risk_level)
test_predictions_df['correct'] = test_predictions_df['actual_risk'] == test_predictions_df['predicted_risk']

accuracy = test_predictions_df['correct'].mean() * 100
print(f"   Risk Level Classification Accuracy: {accuracy:.2f}%")

for risk in ['Low Risk', 'Medium Risk', 'High Risk']:
    subset = test_predictions_df[test_predictions_df['actual_risk'] == risk]
    if len(subset) > 0:
        risk_accuracy = subset['correct'].mean() * 100
        print(f"   {risk:.<20} {risk_accuracy:.1f}% ({len(subset)} samples)")

# Save model and preprocessing objects
print("\n💾 Saving model and artifacts...")

artifacts = {
    'model': rf_model,
    'scaler': scaler,
    'label_encoders': label_encoders,
    'feature_columns': feature_columns,
    'categorical_features': categorical_features,
    'model_metrics': {
        'test_mae': float(test_mae),
        'test_rmse': float(test_rmse),
        'test_r2': float(test_r2),
        'risk_accuracy': float(accuracy),
        'train_samples': len(X_train),
        'test_samples': len(X_test),
        'trained_date': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }
}

joblib.dump(artifacts, 'credit_score_model.pkl')
print("   ✅ Model saved to 'credit_score_model.pkl'")

# Save metadata as JSON
with open('model_info.json', 'w') as f:
    json.dump(artifacts['model_metrics'], f, indent=2)
print("   ✅ Metadata saved to 'model_info.json'")

print("\n" + "=" * 60)
print("✅ MODEL TRAINING COMPLETE!")
print("=" * 60)
print(f"\n🎯 Model Performance Summary:")
print(f"   • Test R² Score: {test_r2:.4f}")
print(f"   • Test MAE: {test_mae:.2f} points")
print(f"   • Risk Classification Accuracy: {accuracy:.2f}%")
print(f"   • Ready for deployment!")
