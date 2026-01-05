"""
Quick MongoDB Data Checker
Shows current data in agro_credex database
"""

from pymongo import MongoClient
from datetime import datetime

def check_mongodb():
    """Check MongoDB data"""
    print("\n" + "="*60)
    print("📊 MONGODB DATA CHECK - Agro Credex")
    print("="*60)
    
    try:
        # Connect to MongoDB
        client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=3000)
        db = client['agro_credex']
        
        # Test connection
        client.admin.command('ping')
        print("\n✅ Connected to MongoDB successfully")
        
        # Get collection counts
        print("\n📈 Collection Counts:")
        print(f"   👨‍🌾 Farmers: {db.farmers.count_documents({})}")
        print(f"   🏦 Bankers: {db.bankers.count_documents({})}")
        print(f"   💰 Loan Applications: {db.loanapplications.count_documents({})}")
        print(f"   💳 Payments: {db.payments.count_documents({})}")
        
        # Show recent farmers
        print("\n👨‍🌾 Recent Farmers:")
        farmers = list(db.farmers.find().sort("createdAt", -1).limit(5))
        if farmers:
            for i, farmer in enumerate(farmers, 1):
                name = farmer.get('name', 'N/A')
                email = farmer.get('email', 'N/A')
                land = farmer.get('landSize', 0)
                docs = len(farmer.get('documents', []))
                print(f"   {i}. {name}")
                print(f"      Email: {email}")
                print(f"      Land: {land} acres")
                print(f"      Documents: {docs} uploaded")
        else:
            print("   No farmers found")
        
        # Show recent bankers
        print("\n🏦 Recent Bankers:")
        bankers = list(db.bankers.find().sort("createdAt", -1).limit(3))
        if bankers:
            for i, banker in enumerate(bankers, 1):
                name = banker.get('name', 'N/A')
                email = banker.get('email', 'N/A')
                bank = banker.get('bankName', 'N/A')
                print(f"   {i}. {name} ({bank})")
                print(f"      Email: {email}")
        else:
            print("   No bankers found")
        
        # Show loan applications
        print("\n💰 Loan Applications:")
        loans = list(db.loanapplications.find().sort("createdAt", -1).limit(5))
        if loans:
            # Status breakdown
            pending = db.loanapplications.count_documents({"status": "pending"})
            approved = db.loanapplications.count_documents({"status": "approved"})
            rejected = db.loanapplications.count_documents({"status": "rejected"})
            
            print(f"   Status: {pending} Pending, {approved} Approved, {rejected} Rejected")
            print("\n   Recent Loans:")
            
            for i, loan in enumerate(loans, 1):
                amount = loan.get('amount', 0)
                status = loan.get('status', 'unknown')
                purpose = loan.get('purpose', 'N/A')
                credit_score = loan.get('creditScore', 'Not calculated')
                
                print(f"   {i}. ₹{amount:,} - {status.upper()}")
                print(f"      Purpose: {purpose}")
                print(f"      Credit Score: {credit_score}")
                
                # Check if documents uploaded
                land_docs = loan.get('landDocuments', [])
                id_proof = loan.get('idProof', [])
                if land_docs or id_proof:
                    print(f"      📄 Documents: {len(land_docs)} land, {len(id_proof)} ID")
                
                # Check if ML prediction exists
                if 'riskFactors' in loan:
                    factors = loan.get('riskFactors', [])
                    print(f"      ⚠️ Risk Factors: {', '.join(factors[:2])}")
                
                # Check if rejection explanation exists
                if 'rejectionExplanation' in loan:
                    exp = loan['rejectionExplanation']
                    policy_count = len(exp.get('policy_references', []))
                    scheme_count = len(exp.get('relevant_schemes', []))
                    print(f"      📚 RAG Explanation: {policy_count} policies, {scheme_count} schemes")
                
                print()
        else:
            print("   No loan applications found")
        
        # File upload verification
        print("📁 Document Upload Status:")
        farmers_with_docs = db.farmers.count_documents({
            "documents": {"$exists": True, "$ne": []}
        })
        loans_with_docs = db.loanapplications.count_documents({
            "landDocuments": {"$exists": True, "$ne": []}
        })
        print(f"   👨‍🌾 Farmers with documents: {farmers_with_docs}")
        print(f"   💰 Loans with documents: {loans_with_docs}")
        
        # ML predictions
        print("\n🤖 ML Predictions:")
        loans_with_ml = db.loanapplications.count_documents({
            "creditScore": {"$exists": True}
        })
        loans_with_rag = db.loanapplications.count_documents({
            "rejectionExplanation": {"$exists": True}
        })
        print(f"   Loans with ML prediction: {loans_with_ml}")
        print(f"   Loans with RAG explanation: {loans_with_rag}")
        
        print("\n" + "="*60)
        print("✅ MongoDB is working and storing data!")
        print("="*60 + "\n")
        
        return True
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        print("\n💡 Make sure MongoDB is running:")
        print("   Windows: net start MongoDB")
        print("   Or: mongod --dbpath C:\\data\\db")
        print("\n" + "="*60 + "\n")
        return False


if __name__ == '__main__':
    check_mongodb()
