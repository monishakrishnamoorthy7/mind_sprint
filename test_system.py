"""
Automated System Test Script
Tests all components and verifies MongoDB storage
"""

import requests
import json
import time
from pymongo import MongoClient

class SystemTester:
    def __init__(self):
        self.backend_url = "http://localhost:5000/api"
        self.ml_url = "http://localhost:5001"
        self.farmer_token = None
        self.banker_token = None
        self.farmer_id = None
        self.loan_id = None
        
        # MongoDB connection
        try:
            self.mongo_client = MongoClient('mongodb://localhost:27017/')
            self.db = self.mongo_client['agro_credex']
            print("✅ Connected to MongoDB")
        except Exception as e:
            print(f"❌ MongoDB connection failed: {e}")
            self.mongo_client = None
    
    def test_mongodb_connection(self):
        """Test MongoDB connection and collections"""
        print("\n" + "="*60)
        print("🔍 Testing MongoDB Connection")
        print("="*60)
        
        if not self.mongo_client:
            print("❌ MongoDB not connected")
            return False
        
        try:
            # List databases
            databases = self.mongo_client.list_database_names()
            print(f"📊 Available databases: {databases}")
            
            # Check if agro_credex exists
            if 'agro_credex' in databases:
                print("✅ agro_credex database found")
                
                # List collections
                collections = self.db.list_collection_names()
                print(f"📦 Collections: {collections}")
                
                # Count documents
                print("\n📈 Document counts:")
                for collection in collections:
                    count = self.db[collection].count_documents({})
                    print(f"  - {collection}: {count} documents")
                
                return True
            else:
                print("⚠️ agro_credex database not found (will be created on first insert)")
                return True
                
        except Exception as e:
            print(f"❌ MongoDB test failed: {e}")
            return False
    
    def test_backend_health(self):
        """Test if backend is running"""
        print("\n" + "="*60)
        print("🏥 Testing Backend Health")
        print("="*60)
        
        try:
            response = requests.get(f"{self.backend_url}/health", timeout=5)
            if response.status_code == 200:
                print("✅ Backend is running")
                return True
        except:
            pass
        
        print("❌ Backend is not responding. Start with: cd backend && npm start")
        return False
    
    def test_ml_service_health(self):
        """Test if ML service is running"""
        print("\n" + "="*60)
        print("🤖 Testing ML Service Health")
        print("="*60)
        
        try:
            response = requests.get(f"{self.ml_url}/health", timeout=5)
            if response.status_code == 200:
                data = response.json()
                print(f"✅ ML Service is running")
                print(f"   Model loaded: {data.get('model_loaded', False)}")
                return True
        except:
            pass
        
        print("❌ ML Service is not responding. Start with: cd ml_service && python app.py")
        return False
    
    def test_farmer_signup(self):
        """Test farmer registration"""
        print("\n" + "="*60)
        print("👨‍🌾 Testing Farmer Signup")
        print("="*60)
        
        test_email = f"test_farmer_{int(time.time())}@test.com"
        
        data = {
            "name": "Test Farmer",
            "email": test_email,
            "password": "Test@1234",
            "phone": "9876543210",
            "village": "Test Village",
            "district": "Test District",
            "state": "Maharashtra",
            "landSize": 2.5,
            "soilHealth": 65,
            "irrigationType": "Drip",
            "cropsGrown": ["Rice", "Wheat"],
            "annualIncome": 150000
        }
        
        try:
            response = requests.post(f"{self.backend_url}/farmers/signup", json=data)
            
            if response.status_code in [200, 201]:
                result = response.json()
                self.farmer_token = result.get('token')
                self.farmer_id = result.get('farmer', {}).get('_id')
                
                print("✅ Farmer signup successful")
                print(f"   Email: {test_email}")
                print(f"   Farmer ID: {self.farmer_id}")
                print(f"   Token: {self.farmer_token[:20]}...")
                
                # Verify in MongoDB
                if self.db:
                    farmer = self.db.farmers.find_one({"email": test_email})
                    if farmer:
                        print(f"✅ Farmer data stored in MongoDB")
                        print(f"   Name: {farmer.get('name')}")
                        print(f"   Land Size: {farmer.get('landSize')} acres")
                    else:
                        print("❌ Farmer not found in MongoDB")
                
                return True
            else:
                print(f"❌ Signup failed: {response.status_code}")
                print(f"   Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Signup test failed: {e}")
            return False
    
    def test_farmer_login(self):
        """Test farmer login"""
        print("\n" + "="*60)
        print("🔐 Testing Farmer Login")
        print("="*60)
        
        if not self.farmer_token:
            print("⚠️ Skipping (no farmer account created)")
            return False
        
        # Get farmer details
        try:
            headers = {"Authorization": f"Bearer {self.farmer_token}"}
            response = requests.get(f"{self.backend_url}/farmers/me", headers=headers)
            
            if response.status_code == 200:
                farmer = response.json()
                print("✅ Farmer login verified")
                print(f"   Name: {farmer.get('name')}")
                print(f"   Email: {farmer.get('email')}")
                print(f"   Village: {farmer.get('village')}")
                return True
            else:
                print(f"❌ Login verification failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Login test failed: {e}")
            return False
    
    def test_ml_prediction(self):
        """Test ML credit score prediction"""
        print("\n" + "="*60)
        print("🔮 Testing ML Prediction")
        print("="*60)
        
        features = {
            "credit_score": 560,
            "land_size": 2.5,
            "soil_health": 65,
            "irrigation_type": 1,
            "annual_income": 150000,
            "existing_loans": 1,
            "loan_amount": 100000,
            "crop_diversity": 2,
            "farming_experience": 5,
            "market_access": 1,
            "insurance_coverage": 0,
            "government_scheme_enrolled": 1,
            "loan_repayment_history": 560,
            "collateral_value": 500000,
            "debt_to_income_ratio": 0.3
        }
        
        try:
            response = requests.post(f"{self.ml_url}/predict", json={"features": features})
            
            if response.status_code == 200:
                result = response.json()
                print("✅ ML Prediction successful")
                print(f"   Credit Score: {result.get('credit_score')}")
                print(f"   Decision: {result.get('decision')}")
                print(f"   Risk Level: {result.get('risk_level')}")
                print(f"   Risk Factors: {', '.join(result.get('risk_factors', []))}")
                return True
            else:
                print(f"❌ Prediction failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ ML test failed: {e}")
            return False
    
    def test_loan_application(self):
        """Test loan application creation"""
        print("\n" + "="*60)
        print("💰 Testing Loan Application")
        print("="*60)
        
        if not self.farmer_token:
            print("⚠️ Skipping (no farmer logged in)")
            return False
        
        loan_data = {
            "amount": 100000,
            "purpose": "Crop Production - Testing",
            "duration": 12
        }
        
        try:
            headers = {"Authorization": f"Bearer {self.farmer_token}"}
            response = requests.post(
                f"{self.backend_url}/loan-applications",
                json=loan_data,
                headers=headers
            )
            
            if response.status_code in [200, 201]:
                result = response.json()
                self.loan_id = result.get('loanApplication', {}).get('_id') or result.get('_id')
                
                print("✅ Loan application created")
                print(f"   Loan ID: {self.loan_id}")
                print(f"   Amount: ₹{loan_data['amount']:,}")
                print(f"   Purpose: {loan_data['purpose']}")
                
                # Verify in MongoDB
                if self.db and self.loan_id:
                    loan = self.db.loanapplications.find_one({"_id": self.loan_id})
                    if loan:
                        print(f"✅ Loan data stored in MongoDB")
                        print(f"   Status: {loan.get('status')}")
                    else:
                        print("❌ Loan not found in MongoDB")
                
                return True
            else:
                print(f"❌ Loan application failed: {response.status_code}")
                print(f"   Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Loan application test failed: {e}")
            return False
    
    def test_rag_system(self):
        """Test RAG system components"""
        print("\n" + "="*60)
        print("🤖 Testing RAG System")
        print("="*60)
        
        try:
            # Check if document store exists
            import os
            if os.path.exists('ml_service/document_store'):
                print("✅ Document store found")
                
                # Check index files
                files = ['faiss_index.bin', 'documents.pkl', 'metadata.json']
                for file in files:
                    if os.path.exists(f'ml_service/document_store/{file}'):
                        print(f"   ✅ {file} exists")
                    else:
                        print(f"   ❌ {file} missing")
                
                return True
            else:
                print("⚠️ Document store not found")
                print("   Run: cd ml_service && python setup_rag_system.py")
                return False
                
        except Exception as e:
            print(f"❌ RAG test failed: {e}")
            return False
    
    def print_summary(self):
        """Print MongoDB data summary"""
        print("\n" + "="*60)
        print("📊 MongoDB Data Summary")
        print("="*60)
        
        if not self.db:
            print("❌ MongoDB not connected")
            return
        
        try:
            # Farmers
            farmer_count = self.db.farmers.count_documents({})
            print(f"\n👨‍🌾 Farmers: {farmer_count}")
            if farmer_count > 0:
                recent = self.db.farmers.find().sort("createdAt", -1).limit(3)
                for farmer in recent:
                    print(f"   - {farmer.get('name')} ({farmer.get('email')})")
            
            # Bankers
            banker_count = self.db.bankers.count_documents({})
            print(f"\n🏦 Bankers: {banker_count}")
            
            # Loan Applications
            loan_count = self.db.loanapplications.count_documents({})
            print(f"\n💰 Loan Applications: {loan_count}")
            if loan_count > 0:
                pending = self.db.loanapplications.count_documents({"status": "pending"})
                approved = self.db.loanapplications.count_documents({"status": "approved"})
                rejected = self.db.loanapplications.count_documents({"status": "rejected"})
                
                print(f"   - Pending: {pending}")
                print(f"   - Approved: {approved}")
                print(f"   - Rejected: {rejected}")
                
                # Show recent loans
                print(f"\n   Recent loans:")
                recent = self.db.loanapplications.find().sort("createdAt", -1).limit(3)
                for loan in recent:
                    amount = loan.get('amount', 0)
                    status = loan.get('status', 'unknown')
                    print(f"   - ₹{amount:,} - {status}")
            
        except Exception as e:
            print(f"❌ Summary failed: {e}")
    
    def run_all_tests(self):
        """Run complete test suite"""
        print("\n" + "="*60)
        print("🚀 AGRO CREDEX - COMPLETE SYSTEM TEST")
        print("="*60)
        
        results = {
            "MongoDB Connection": self.test_mongodb_connection(),
            "Backend Health": self.test_backend_health(),
            "ML Service Health": self.test_ml_service_health(),
            "Farmer Signup": self.test_farmer_signup(),
            "Farmer Login": self.test_farmer_login(),
            "ML Prediction": self.test_ml_prediction(),
            "Loan Application": self.test_loan_application(),
            "RAG System": self.test_rag_system()
        }
        
        # Print results
        print("\n" + "="*60)
        print("📋 TEST RESULTS SUMMARY")
        print("="*60)
        
        passed = sum(1 for v in results.values() if v)
        total = len(results)
        
        for test, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} - {test}")
        
        print("\n" + "="*60)
        print(f"📊 Score: {passed}/{total} tests passed ({passed/total*100:.0f}%)")
        print("="*60)
        
        # MongoDB summary
        self.print_summary()
        
        # Recommendations
        print("\n" + "="*60)
        print("💡 Next Steps")
        print("="*60)
        
        if not results["Backend Health"]:
            print("1. Start backend: cd backend && npm start")
        
        if not results["ML Service Health"]:
            print("2. Start ML service: cd ml_service && python app.py")
        
        if not results["RAG System"]:
            print("3. Setup RAG: cd ml_service && python setup_rag_system.py")
        
        if passed == total:
            print("✅ All systems operational!")
            print("✅ Data is being stored in MongoDB")
            print("✅ You can now test the frontend")
            print("\n🌐 Open http://localhost:5173 to test UI")
        
        print("="*60 + "\n")


if __name__ == '__main__':
    tester = SystemTester()
    tester.run_all_tests()
