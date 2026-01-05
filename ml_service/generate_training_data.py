"""
Generate synthetic agricultural loan training data
"""
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

np.random.seed(42)

# Number of samples
n_samples = 5000

# Generate synthetic data
data = {
    'land_size': np.random.uniform(1, 50, n_samples),
    'crop_type': np.random.choice(['Wheat', 'Rice', 'Cotton', 'Sugarcane', 'Maize', 'Pulses'], n_samples),
    'soil_health_index': np.random.uniform(30, 100, n_samples),
    'past_loan_count': np.random.randint(0, 10, n_samples),
    'emi_delay_days': np.random.choice([0, 0, 0, 5, 10, 15, 30, 45, 60, 90], n_samples),
    'average_yield': np.random.uniform(10, 100, n_samples),
    'irrigation_type': np.random.choice(['Drip', 'Sprinkler', 'Canal', 'Rainfed'], n_samples),
    'weather_risk_index': np.random.uniform(0, 100, n_samples)
}

df = pd.DataFrame(data)

# Create credit score based on features with realistic relationships
def calculate_credit_score(row):
    """
    Calculate credit score based on agricultural factors
    Better features = higher score
    """
    base_score = 500
    
    # Land size (larger = slightly better, up to 20 acres optimal)
    land_score = min(row['land_size'] * 2, 40)
    
    # Soil health (direct impact)
    soil_score = row['soil_health_index'] * 1.5
    
    # Past loans (some history is good, too many is risky)
    if row['past_loan_count'] <= 3:
        loan_history_score = row['past_loan_count'] * 20
    else:
        loan_history_score = 60 - (row['past_loan_count'] - 3) * 10
    
    # EMI delays (very negative impact)
    delay_penalty = row['emi_delay_days'] * -2
    
    # Average yield (productivity indicator)
    yield_score = row['average_yield'] * 0.8
    
    # Irrigation type bonus
    irrigation_bonus = {
        'Drip': 40,
        'Sprinkler': 30,
        'Canal': 20,
        'Rainfed': 0
    }[row['irrigation_type']]
    
    # Weather risk (lower risk = better)
    weather_score = (100 - row['weather_risk_index']) * 0.5
    
    # Calculate final score
    score = (base_score + land_score + soil_score + loan_history_score + 
             delay_penalty + yield_score + irrigation_bonus + weather_score)
    
    # Add some random variation
    score += np.random.normal(0, 30)
    
    # Clip to valid range
    return np.clip(score, 300, 850)

df['credit_score'] = df.apply(calculate_credit_score, axis=1)

# Save to CSV
df.to_csv('agricultural_loan_data.csv', index=False)

print(f"✅ Generated {n_samples} training samples")
print(f"\nCredit Score Distribution:")
print(df['credit_score'].describe())
print(f"\nRisk Distribution:")
print(f"Low Risk (>=700): {(df['credit_score'] >= 700).sum()} ({(df['credit_score'] >= 700).sum()/len(df)*100:.1f}%)")
print(f"Medium Risk (600-699): {((df['credit_score'] >= 600) & (df['credit_score'] < 700)).sum()} ({((df['credit_score'] >= 600) & (df['credit_score'] < 700)).sum()/len(df)*100:.1f}%)")
print(f"High Risk (<600): {(df['credit_score'] < 600).sum()} ({(df['credit_score'] < 600).sum()/len(df)*100:.1f}%)")
print("\n✅ Data saved to 'agricultural_loan_data.csv'")
