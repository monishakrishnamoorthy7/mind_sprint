"""
Document Embedding and Retrieval System
Processes PDFs of RBI guidelines, govt schemes, and bank policies
Creates embeddings and enables similarity search
"""

import os
import json
import PyPDF2
import pdfplumber
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
from typing import List, Dict, Tuple
import pickle

class DocumentRetriever:
    """
    Document embedding and retrieval system using Sentence Transformers and FAISS
    """
    
    def __init__(self, model_name='all-MiniLM-L6-v2'):
        """
        Initialize the retriever with embedding model
        
        Args:
            model_name: HuggingFace model name for embeddings
        """
        print(f"🔄 Loading embedding model: {model_name}")
        self.model = SentenceTransformer(model_name)
        self.index = None
        self.documents = []
        self.metadata = []
        self.embedding_dim = 384  # for all-MiniLM-L6-v2
        
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """
        Extract text from PDF file
        
        Args:
            pdf_path: Path to PDF file
            
        Returns:
            Extracted text
        """
        text = ""
        
        try:
            # Try pdfplumber first (better for complex PDFs)
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"⚠️ pdfplumber failed, trying PyPDF2: {e}")
            # Fallback to PyPDF2
            try:
                with open(pdf_path, 'rb') as file:
                    pdf_reader = PyPDF2.PdfReader(file)
                    for page in pdf_reader.pages:
                        text += page.extract_text() + "\n"
            except Exception as e2:
                print(f"❌ PDF extraction failed: {e2}")
                return ""
        
        return text.strip()
    
    def chunk_text(self, text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
        """
        Split text into overlapping chunks
        
        Args:
            text: Input text
            chunk_size: Size of each chunk in characters
            overlap: Overlap between chunks
            
        Returns:
            List of text chunks
        """
        chunks = []
        start = 0
        text_length = len(text)
        
        while start < text_length:
            end = start + chunk_size
            chunk = text[start:end]
            
            # Try to end at sentence boundary
            if end < text_length:
                last_period = chunk.rfind('.')
                last_newline = chunk.rfind('\n')
                boundary = max(last_period, last_newline)
                
                if boundary > chunk_size * 0.5:  # Only if boundary is reasonable
                    chunk = chunk[:boundary + 1]
                    end = start + boundary + 1
            
            chunks.append(chunk.strip())
            start = end - overlap
        
        return chunks
    
    def process_documents(self, pdf_directory: str, output_dir: str = 'document_store'):
        """
        Process all PDFs in directory and create embeddings
        
        Args:
            pdf_directory: Directory containing PDF files
            output_dir: Directory to save processed data
        """
        print("\n" + "=" * 60)
        print("📚 Processing Documents")
        print("=" * 60)
        
        os.makedirs(output_dir, exist_ok=True)
        
        all_chunks = []
        all_metadata = []
        
        # Get all PDF files
        pdf_files = [f for f in os.listdir(pdf_directory) if f.endswith('.pdf')]
        
        if not pdf_files:
            print(f"⚠️ No PDF files found in {pdf_directory}")
            return
        
        print(f"\n📄 Found {len(pdf_files)} PDF files")
        
        for idx, pdf_file in enumerate(pdf_files, 1):
            pdf_path = os.path.join(pdf_directory, pdf_file)
            print(f"\n{idx}. Processing: {pdf_file}")
            
            # Extract text
            text = self.extract_text_from_pdf(pdf_path)
            
            if not text:
                print(f"   ⚠️ No text extracted from {pdf_file}")
                continue
            
            print(f"   ✅ Extracted {len(text)} characters")
            
            # Chunk text
            chunks = self.chunk_text(text)
            print(f"   ✅ Created {len(chunks)} chunks")
            
            # Create metadata for each chunk
            for chunk_idx, chunk in enumerate(chunks):
                all_chunks.append(chunk)
                all_metadata.append({
                    'source_file': pdf_file,
                    'chunk_index': chunk_idx,
                    'total_chunks': len(chunks),
                    'document_type': self._classify_document(pdf_file),
                    'section': self._extract_section(chunk)
                })
        
        print(f"\n✅ Total chunks created: {len(all_chunks)}")
        
        # Create embeddings
        print("\n🔄 Creating embeddings...")
        embeddings = self.model.encode(all_chunks, show_progress_bar=True)
        print(f"✅ Embeddings created: {embeddings.shape}")
        
        # Create FAISS index
        print("\n🔄 Building FAISS index...")
        self.index = faiss.IndexFlatL2(self.embedding_dim)
        self.index.add(embeddings.astype('float32'))
        print(f"✅ Index built with {self.index.ntotal} vectors")
        
        # Store data
        self.documents = all_chunks
        self.metadata = all_metadata
        
        # Save to disk
        print("\n💾 Saving to disk...")
        
        # Save FAISS index
        faiss.write_index(self.index, os.path.join(output_dir, 'faiss_index.bin'))
        
        # Save documents and metadata
        with open(os.path.join(output_dir, 'documents.pkl'), 'wb') as f:
            pickle.dump(self.documents, f)
        
        with open(os.path.join(output_dir, 'metadata.json'), 'w', encoding='utf-8') as f:
            json.dump(self.metadata, f, indent=2, ensure_ascii=False)
        
        print(f"✅ Data saved to {output_dir}")
        print("\n" + "=" * 60)
    
    def load_index(self, index_dir: str = 'document_store'):
        """
        Load pre-built index from disk
        
        Args:
            index_dir: Directory containing saved index
        """
        print(f"📂 Loading index from {index_dir}")
        
        # Load FAISS index
        index_path = os.path.join(index_dir, 'faiss_index.bin')
        if not os.path.exists(index_path):
            raise FileNotFoundError(f"Index not found at {index_path}")
        
        self.index = faiss.read_index(index_path)
        
        # Load documents
        with open(os.path.join(index_dir, 'documents.pkl'), 'rb') as f:
            self.documents = pickle.load(f)
        
        # Load metadata
        with open(os.path.join(index_dir, 'metadata.json'), 'r', encoding='utf-8') as f:
            self.metadata = json.load(f)
        
        print(f"✅ Loaded {len(self.documents)} documents")
    
    def search(self, query: str, top_k: int = 5) -> List[Dict]:
        """
        Search for relevant documents using similarity search
        
        Args:
            query: Search query
            top_k: Number of results to return
            
        Returns:
            List of relevant document snippets with metadata
        """
        if self.index is None:
            raise ValueError("Index not loaded. Call load_index() first.")
        
        # Create query embedding
        query_embedding = self.model.encode([query])
        
        # Search in FAISS index
        distances, indices = self.index.search(query_embedding.astype('float32'), top_k)
        
        # Prepare results
        results = []
        for idx, (distance, doc_idx) in enumerate(zip(distances[0], indices[0])):
            if doc_idx < len(self.documents):
                results.append({
                    'rank': idx + 1,
                    'text': self.documents[doc_idx],
                    'metadata': self.metadata[doc_idx],
                    'similarity_score': float(1 / (1 + distance)),  # Convert distance to similarity
                    'relevance': 'High' if distance < 50 else 'Medium' if distance < 100 else 'Low'
                })
        
        return results
    
    def search_by_category(self, query: str, category: str, top_k: int = 3) -> List[Dict]:
        """
        Search within a specific document category
        
        Args:
            query: Search query
            category: Document category (e.g., 'RBI', 'NABARD', 'Government Scheme')
            top_k: Number of results
            
        Returns:
            Filtered search results
        """
        all_results = self.search(query, top_k=top_k * 3)  # Get more results to filter
        
        # Filter by category
        filtered = [r for r in all_results if category.lower() in r['metadata']['document_type'].lower()]
        
        return filtered[:top_k]
    
    def _classify_document(self, filename: str) -> str:
        """
        Classify document type based on filename
        """
        filename_lower = filename.lower()
        
        if 'rbi' in filename_lower or 'reserve bank' in filename_lower:
            return 'RBI Guideline'
        elif 'nabard' in filename_lower:
            return 'NABARD Policy'
        elif 'pmkisan' in filename_lower or 'pm-kisan' in filename_lower:
            return 'Government Scheme - PM-KISAN'
        elif 'pmfby' in filename_lower:
            return 'Government Scheme - PMFBY'
        elif 'pmksy' in filename_lower:
            return 'Government Scheme - PMKSY'
        elif 'kcc' in filename_lower or 'kisan credit' in filename_lower:
            return 'Government Scheme - KCC'
        elif 'scheme' in filename_lower:
            return 'Government Scheme'
        elif 'policy' in filename_lower:
            return 'Bank Policy'
        else:
            return 'General Document'
    
    def _extract_section(self, text: str) -> str:
        """
        Try to extract section number/name from text
        """
        lines = text.split('\n')[:3]  # Check first 3 lines
        
        for line in lines:
            # Look for patterns like "Section 3.2", "Chapter 4", etc.
            if 'section' in line.lower() or 'chapter' in line.lower():
                return line.strip()
        
        return "Main Content"


def create_sample_documents():
    """
    Create sample policy documents for testing
    """
    print("📝 Creating sample documents...")
    
    os.makedirs('policy_documents', exist_ok=True)
    
    sample_docs = []
    
    # Sample RBI guideline content
    rbi_content = """
    Reserve Bank of India
    Master Circular on Agricultural Lending
    
    Section 3.2 - Credit Assessment Guidelines
    
    Minimum Credit Score Requirements:
    For agricultural loans above ₹50,000, a minimum credit score of 600 is required.
    This ensures that borrowers have demonstrated a reasonable repayment capacity
    in their past financial dealings.
    
    Section 4.1 - Loan Repayment Assessment
    
    Evaluation of Past Repayment Behavior:
    More than 3 EMI delays in past loans indicate high default risk. Banks must
    assess the borrower's repayment history carefully before approving new loans.
    Regular EMI delays suggest potential difficulty in managing loan repayments.
    
    Section 5.2 - Land Quality Assessment
    
    Soil Health Requirements:
    A minimum soil health index of 40/100 is required for agricultural loans.
    Soil health directly impacts crop productivity and the farmer's ability to
    generate sufficient income for loan repayment.
    """
    
    # Sample NABARD guideline
    nabard_content = """
    National Bank for Agriculture and Rural Development (NABARD)
    Guidelines for Agricultural Credit
    
    Section 2.3 - Minimum Land Requirements
    
    Land Size Criteria:
    - Minimum 0.5 acres for unsecured loans up to ₹50,000
    - Minimum 1 acre for loans between ₹50,000 and ₹2,00,000
    - Minimum 2 acres for loans above ₹2,00,000
    
    Land size affects loan repayment capacity as it determines the production
    potential and collateral value of the farm.
    
    Section 3.4 - Irrigation Infrastructure Requirements
    
    Reliable Water Source:
    For loans above ₹1 lakh, a reliable irrigation source is required.
    Adequate irrigation ensures consistent crop production regardless of
    rainfall patterns, reducing risk of crop failure.
    """
    
    # Sample PM-KISAN scheme document
    pmkisan_content = """
    Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)
    
    Overview:
    PM-KISAN provides direct income support of ₹6,000 per year to all landholding
    farmers in three equal installments of ₹2,000 each.
    
    Eligibility:
    - All landholding farmers are eligible
    - No minimum land size requirement
    - Tenant farmers and sharecroppers included (state-specific)
    
    Benefits:
    - Builds financial stability
    - Helps meet agricultural expenses
    - Improves creditworthiness over time
    - No need to repay (not a loan)
    
    How to Apply:
    Visit https://pmkisan.gov.in or contact local agriculture office
    """
    
    # Sample KCC scheme document
    kcc_content = """
    Kisan Credit Card (KCC) Scheme
    
    Purpose:
    Provide timely credit support for agricultural needs with simplified procedures.
    
    Features:
    - Credit limit up to ₹3 lakh without collateral
    - Interest rate: 7% (with 3% interest subvention)
    - Effective rate: 4% for timely repayment
    - Flexible repayment based on crop cycle
    
    Eligibility:
    - Farmers with land ownership
    - Tenant farmers with valid lease agreement
    - Oral lessees and sharecroppers (in some states)
    
    Benefits for Credit Building:
    - Start with small credit limit
    - Build repayment history
    - Improves credit score gradually
    - Pathway to larger loans
    """
    
    # Store sample documents
    sample_docs.append({
        'filename': 'RBI_Agricultural_Lending_Guidelines.txt',
        'content': rbi_content,
        'document_type': 'RBI Guideline'
    })
    
    sample_docs.append({
        'filename': 'NABARD_Credit_Guidelines.txt',
        'content': nabard_content,
        'document_type': 'NABARD Policy'
    })
    
    sample_docs.append({
        'filename': 'KCC_Scheme_Guidelines.txt',
        'content': kcc_content,
        'document_type': 'Government Schemes'
    })
    
    print("✅ Sample documents created in 'policy_documents/' directory")
    print("\nTo use real documents:")
    print("1. Place PDF files in the 'policy_documents/' directory")
    print("2. Run: python document_retriever.py")
    
    return sample_docs


if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("📚 Document Retriever - Setup")
    print("=" * 60)
    
    # Create sample documents if needed
    if not os.path.exists('policy_documents') or len(os.listdir('policy_documents')) == 0:
        print("\n⚠️ No policy documents found. Creating samples...")
        create_sample_documents()
        print("\n💡 For production: Add real PDF documents to 'policy_documents/' folder")
    
    # Initialize retriever
    retriever = DocumentRetriever()
    
    # Check if documents directory has PDFs
    pdf_dir = 'policy_documents'
    if os.path.exists(pdf_dir):
        pdf_files = [f for f in os.listdir(pdf_dir) if f.endswith('.pdf')]
        
        if pdf_files:
            # Process PDFs
            retriever.process_documents(pdf_dir)
        else:
            print("\n⚠️ No PDF files found. Using sample text documents...")
            print("Place PDF files in 'policy_documents/' and run again.")
    
    print("\n✅ Setup complete!")
    print("\nNext steps:")
    print("1. Add PDF documents to 'policy_documents/' folder")
    print("2. Run this script again to process them")
    print("3. Use ai_explanation_generator.py to generate explanations")
