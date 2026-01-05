"""
Setup script for RAG system
Creates sample policy documents and builds document index
"""

from document_retriever import DocumentRetriever
import os
import faiss
import numpy as np
import pickle
import json

def setup_rag_system():
    """Setup complete RAG system"""
    print("\n" + "=" * 60)
    print("🚀 Setting Up RAG System for Loan Rejection Explanations")
    print("=" * 60)
    
    # Initialize retriever
    print("\n📚 Step 1: Creating sample policy documents...")
    
    # Create samples if needed
    from document_retriever import create_sample_documents
    create_sample_documents()
    
    retriever = DocumentRetriever()
    
    # Process documents
    print("\n📝 Step 2: Processing documents and creating embeddings...")
    
    # Get sample documents
    sample_docs = create_sample_documents()
    
    # Process sample documents as text
    all_text = []
    all_metadata = []
    
    for doc in sample_docs:
        content = doc['content']
        # Split into chunks
        chunks = retriever.chunk_text(content)
        for chunk in chunks:
            all_text.append(chunk)
            all_metadata.append({
                'filename': doc['filename'],
                'document_type': doc['document_type'],
                'section': 'General'
            })
    
    # Create embeddings
    print("Creating embeddings...")
    embeddings = retriever.model.encode(all_text, show_progress_bar=True)
    
    # Build index
    print("Building FAISS index...")
    retriever.index = faiss.IndexFlatL2(retriever.embedding_dim)
    retriever.index.add(embeddings.astype('float32'))
    
    # Store documents and metadata
    retriever.documents = all_text
    retriever.metadata = all_metadata
    
    # Save manually
    output_dir = 'document_store'
    os.makedirs(output_dir, exist_ok=True)
    
    faiss.write_index(retriever.index, os.path.join(output_dir, 'faiss_index.bin'))
    
    with open(os.path.join(output_dir, 'documents.pkl'), 'wb') as f:
        pickle.dump(retriever.documents, f)
    
    with open(os.path.join(output_dir, 'metadata.json'), 'w', encoding='utf-8') as f:
        json.dump(retriever.metadata, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Sample index created and saved to {output_dir}")
    
    # Test search
    print("\n🔍 Step 3: Testing document retrieval...")
    test_queries = [
        "What are the criteria for agricultural loan approval?",
        "Requirements for EMI payment history",
        "Minimum credit score for farmers"
    ]
    
    for query in test_queries:
        print(f"\nQuery: '{query}'")
        results = retriever.search(query, top_k=2)
        print(f"Found {len(results)} relevant documents")
        for i, result in enumerate(results, 1):
            print(f"  {i}. {result['metadata']['document_type']} - Similarity: {result['similarity_score']:.3f}")
    
    print("\n" + "=" * 60)
    print("✅ RAG System Setup Complete!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Test AI explanation generation: python ai_explanation_generator.py")
    print("2. Generate PDF reports: python pdf_report_generator.py")
    print("3. Add real policy PDFs to 'policy_documents/' folder")
    print("=" * 60 + "\n")


if __name__ == '__main__':
    setup_rag_system()
