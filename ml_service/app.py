"""
Flask API for Agricultural Loan Credit Score Prediction
Provides REST endpoint for real-time credit score prediction
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load trained model and artifacts
print("🔄 Loading ML model...")
try:
    artifacts = joblib.load('credit_score_model.pkl')
    model = artifacts['model']
    scaler = artifacts['scaler']
    label_encoders = artifacts['label_encoders']
    feature_columns = artifacts['feature_columns']
    categorical_features = artifacts['categorical_features']
    model_metrics = artifacts['model_metrics']
    print("✅ Model loaded successfully!")
    print(f"   Trained on: {model_metrics['trained_date']}")
    print(f"   Test R²: {model_metrics['test_r2']:.4f}")
    print(f"   Test MAE: {model_metrics['test_mae']:.2f} points")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None

def preprocess_input(data):
    """
    Preprocess input data with feature engineering
    """
    # Create DataFrame
    df = pd.DataFrame([data])
    
    # Encode categorical features
    for feature in categorical_features:
        if feature in df.columns:
            le = label_encoders[feature]
            # Handle unknown categories
            if df[feature].iloc[0] not in le.classes_:
                # Use most common category as fallback
                df[feature + '_encoded'] = 0
            else:
                df[feature + '_encoded'] = le.transform([df[feature].iloc[0]])[0]
    
    # Create derived features
    df['land_productivity'] = df['average_yield'] / (df['land_size'] + 1)
    df['loan_experience'] = df['past_loan_count'] / (df['past_loan_count'] + 1)
    df['emi_reliability'] = np.where(df['emi_delay_days'] == 0, 1, 
                                      1 / (1 + df['emi_delay_days'] / 30))
    df['soil_irrigation_score'] = df['soil_health_index'] * df['irrigation_type_encoded'] / 10
    df['weather_soil_risk'] = df['weather_risk_index'] * (100 - df['soil_health_index']) / 100
    df['overall_farm_health'] = (df['soil_health_index'] + (100 - df['weather_risk_index'])) / 2
    
    # Select features in correct order
    X = df[feature_columns].values
    
    # Scale features
    X_scaled = scaler.transform(X)
    
    return X_scaled

def get_risk_level(credit_score):
    """
    Determine risk level based on credit score
    """
    if credit_score >= 700:
        return "Low"
    elif credit_score >= 600:
        return "Medium"
    else:
        return "High"

def get_loan_decision(credit_score, risk_level):
    """
    Determine loan decision based on credit score and risk level
    """
    if credit_score >= 700:
        return "Approved"
    elif credit_score >= 600:
        return "Manual Review"
    else:
        return "Rejected"

def get_risk_factors(data, credit_score):
    """
    Identify key risk factors affecting credit score
    """
    factors = []
    
    if data['emi_delay_days'] > 15:
        factors.append({
            'factor': 'EMI Payment Delays',
            'impact': 'High',
            'details': f"{data['emi_delay_days']} days average delay"
        })
    
    if data['soil_health_index'] < 50:
        factors.append({
            'factor': 'Poor Soil Health',
            'impact': 'Medium',
            'details': f"Soil health index: {data['soil_health_index']}"
        })
    
    if data['weather_risk_index'] > 70:
        factors.append({
            'factor': 'High Weather Risk',
            'impact': 'Medium',
            'details': f"Weather risk: {data['weather_risk_index']}/100"
        })
    
    if data['irrigation_type'] == 'Rainfed':
        factors.append({
            'factor': 'Limited Irrigation',
            'impact': 'Low',
            'details': 'Rainfed agriculture increases risk'
        })
    
    if data['past_loan_count'] > 5:
        factors.append({
            'factor': 'Multiple Past Loans',
            'impact': 'Low',
            'details': f"{data['past_loan_count']} previous loans"
        })
    
    return factors

@app.route('/')
def home():
    """API information endpoint"""
    return jsonify({
        'service': 'Agricultural Loan Credit Score API',
        'version': '1.0.0',
        'status': 'operational' if model else 'model not loaded',
        'endpoints': {
            'predict': '/predict (POST)',
            'health': '/health (GET)',
            'model_info': '/model-info (GET)'
        },
        'model_metrics': model_metrics if model else None
    })

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy' if model else 'unhealthy',
        'model_loaded': model is not None,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/model-info')
def model_info():
    """Model information endpoint"""
    if not model:
        return jsonify({'error': 'Model not loaded'}), 500
    
    return jsonify({
        'model_type': 'Random Forest Regressor',
        'metrics': model_metrics,
        'features': feature_columns,
        'input_requirements': {
            'land_size': 'float (acres)',
            'crop_type': 'string (Wheat, Rice, Cotton, Sugarcane, Maize, Pulses)',
            'soil_health_index': 'float (0-100)',
            'past_loan_count': 'int',
            'emi_delay_days': 'int',
            'average_yield': 'float',
            'irrigation_type': 'string (Drip, Sprinkler, Canal, Rainfed)',
            'weather_risk_index': 'float (0-100)'
        }
    })

@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict credit score for agricultural loan
    
    Request body:
    {
        "land_size": float,
        "crop_type": string,
        "soil_health_index": float,
        "past_loan_count": int,
        "emi_delay_days": int,
        "average_yield": float,
        "irrigation_type": string,
        "weather_risk_index": float
    }
    
    Response:
    {
        "credit_score": int,
        "risk_level": string,
        "loan_decision": string,
        "confidence": string,
        "risk_factors": array
    }
    """
    if not model:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        # Get input data
        data = request.get_json()
        
        # Validate required fields
        required_fields = [
            'land_size', 'crop_type', 'soil_health_index', 'past_loan_count',
            'emi_delay_days', 'average_yield', 'irrigation_type', 'weather_risk_index'
        ]
        
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            return jsonify({
                'error': 'Missing required fields',
                'missing': missing_fields
            }), 400
        
        # Preprocess input
        X = preprocess_input(data)
        
        # Make prediction
        credit_score = model.predict(X)[0]
        
        # Ensure score is within valid range
        credit_score = np.clip(credit_score, 300, 850)
        credit_score = int(round(credit_score))
        
        # Determine risk level and loan decision
        risk_level = get_risk_level(credit_score)
        loan_decision = get_loan_decision(credit_score, risk_level)
        
        # Get risk factors
        risk_factors = get_risk_factors(data, credit_score)
        
        # Determine confidence based on input quality
        confidence = "High"
        if data['emi_delay_days'] > 30 or data['soil_health_index'] < 40:
            confidence = "Medium"
        if data['weather_risk_index'] > 80:
            confidence = "Low"
        
        # Calculate recommended loan amount (based on credit score)
        if credit_score >= 750:
            loan_multiplier = 1000
        elif credit_score >= 700:
            loan_multiplier = 750
        elif credit_score >= 650:
            loan_multiplier = 500
        elif credit_score >= 600:
            loan_multiplier = 300
        else:
            loan_multiplier = 100
        
        recommended_loan_amount = int(data['land_size'] * loan_multiplier)
        
        # Build response
        response = {
            'credit_score': credit_score,
            'risk_level': risk_level,
            'loan_decision': loan_decision,
            'confidence': confidence,
            'recommended_loan_amount': recommended_loan_amount,
            'risk_factors': risk_factors,
            'input_summary': {
                'land_size': data['land_size'],
                'crop_type': data['crop_type'],
                'soil_health': data['soil_health_index'],
                'irrigation': data['irrigation_type']
            },
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(response)
    
    except Exception as e:
        return jsonify({
            'error': 'Prediction failed',
            'details': str(e)
        }), 500

@app.route('/batch-predict', methods=['POST'])
def batch_predict():
    """
    Batch prediction endpoint for multiple farmers
    """
    if not model:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        data_list = request.get_json()
        
        if not isinstance(data_list, list):
            return jsonify({'error': 'Input must be an array of farmer data'}), 400
        
        results = []
        for data in data_list:
            try:
                X = preprocess_input(data)
                credit_score = int(round(np.clip(model.predict(X)[0], 300, 850)))
                risk_level = get_risk_level(credit_score)
                loan_decision = get_loan_decision(credit_score, risk_level)
                
                results.append({
                    'farmer_id': data.get('farmer_id', 'unknown'),
                    'credit_score': credit_score,
                    'risk_level': risk_level,
                    'loan_decision': loan_decision
                })
            except Exception as e:
                results.append({
                    'farmer_id': data.get('farmer_id', 'unknown'),
                    'error': str(e)
                })
        
        return jsonify({
            'total': len(data_list),
            'successful': len([r for r in results if 'credit_score' in r]),
            'failed': len([r for r in results if 'error' in r]),
            'results': results
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("🌾 Agricultural Loan Credit Score API")
    print("=" * 60)
    print("\n🚀 Starting Flask server...")
    print("📍 API will be available at: http://localhost:5001")
    print("\nEndpoints:")
    print("  • POST /predict - Get credit score prediction")
    print("  • POST /batch-predict - Batch predictions")
    print("  • GET /model-info - Model information")
    print("  • GET /health - Health check")
    print("\n" + "=" * 60 + "\n")
    
    app.run(host='0.0.0.0', port=5001, debug=False)
