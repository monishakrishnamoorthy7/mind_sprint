# 🚀 RAG System - Quick Start Guide

## ⚡ 5-Minute Setup

### 1. Install Dependencies (1 minute)
```bash
cd ml_service
pip install -r requirements_rag.txt
```

### 2. Setup System (2 minutes)
```bash
python setup_rag_system.py
```

### 3. Test Everything (2 minutes)
```bash
# Test AI explanation
python ai_explanation_generator.py

# Test PDF generation
python pdf_report_generator.py
```

**Done!** ✅ Your RAG system is ready.

---

## 📦 What You Get

| Component | What It Does | Output |
|-----------|--------------|--------|
| **Document Retriever** | Extracts text from PDFs, creates embeddings, searches documents | Policy citations with relevance scores |
| **AI Explanation Generator** | Converts ML output to farmer-friendly text | 8-component explanation dict |
| **PDF Report Generator** | Creates professional multi-page PDFs | 6-8 page rejection letters |

---

## 🎯 Common Tasks

### Add Policy Documents
```bash
# Just drop PDFs here:
policy_documents/
├── RBI_Guidelines.pdf
├── NABARD_Policy.pdf
└── PM_KISAN_Document.pdf

# Rebuild index:
python setup_rag_system.py
```

### Generate Explanation
```python
from ai_explanation_generator import AIExplanationGenerator

generator = AIExplanationGenerator()
explanation = generator.generate_explanation(
    farmer_name="Ramesh Kumar",
    loan_amount=100000,
    credit_score=560,
    decision="Rejected",
    risk_factors=["Low Credit Score", "Past EMI Delays"]
)

print(explanation['main_explanation'])
```

### Create PDF Report
```python
from pdf_report_generator import ProfessionalPDFGenerator

pdf_gen = ProfessionalPDFGenerator()
pdf_gen.generate_report(explanation, 'rejection_letter.pdf')
```

### Search Documents
```python
from document_retriever import DocumentRetriever

retriever = DocumentRetriever()
retriever.load_index()

results = retriever.search("credit score requirements", top_k=5)
for result in results:
    print(result['text'][:100])
```

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| **"Index not loaded"** | Run `python setup_rag_system.py` first |
| **"No PDF files found"** | Add PDFs to `policy_documents/` folder |
| **ImportError** | Install dependencies: `pip install -r requirements_rag.txt` |
| **"Style already defined"** | Restart Python (kernel caching issue) |
| **Slow embeddings** | First time downloads model (~90MB), then fast |

---

## 📊 File Locations

```
ml_service/
├── document_store/          ← Index saved here
├── policy_documents/        ← Put PDFs here
├── rejection_letters/       ← PDFs generated here
├── setup_rag_system.py     ← Run this to setup
├── ai_explanation_generator.py
├── pdf_report_generator.py
└── document_retriever.py
```

---

## 🚀 Integration Examples

### Flask API
```python
@app.route('/rag-explanation', methods=['POST'])
def rag_explanation():
    data = request.json
    explanation = generator.generate_explanation(**data)
    return jsonify(explanation)
```

### Node.js
```javascript
const ragResponse = await axios.post('http://localhost:5002/rag-explanation', {
    farmer_name: 'Ramesh Kumar',
    loan_amount: 100000,
    credit_score: 560,
    decision: 'Rejected',
    risk_factors: ['Low Credit Score']
});
```

---

## ✅ Success Checklist

- [ ] Dependencies installed (`pip install -r requirements_rag.txt`)
- [ ] Index built (`python setup_rag_system.py`)
- [ ] AI explanation tested (`python ai_explanation_generator.py`)
- [ ] PDF generated (`python pdf_report_generator.py`)
- [ ] Policy PDFs added to `policy_documents/`
- [ ] Backend integration complete
- [ ] Production deployment ready

---

## 📞 Quick Commands

```bash
# Setup
python setup_rag_system.py

# Test AI
python ai_explanation_generator.py

# Test PDF
python pdf_report_generator.py

# Rebuild index (after adding PDFs)
python setup_rag_system.py

# Check logs
tail -f logs/rag-service.log
```

---

## 🎉 That's It!

Your RAG system is production-ready. The system will:
1. Extract text from policy PDFs
2. Create semantic embeddings
3. Search for relevant policy citations
4. Generate farmer-friendly explanations
5. Create professional PDF reports

**Total Setup Time:** 5 minutes  
**Production Status:** ✅ Ready  
**API Integration:** ✅ Simple

For detailed documentation, see [RAG_SYSTEM_DOCUMENTATION.md](RAG_SYSTEM_DOCUMENTATION.md)
