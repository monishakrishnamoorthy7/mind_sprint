"""
AI Explanation Generator
Generates clear, farmer-friendly loan rejection explanations
using retrieved document context from RAG system
"""

import os
import json
from typing import Dict, List
from document_retriever import DocumentRetriever


class AIExplanationGenerator:
    """
    Generate farmer-friendly loan rejection explanations
    using retrieved policy documents for context and citations
    """
    
    def __init__(self, retriever: DocumentRetriever = None):
        """
        Initialize with document retriever
        
        Args:
            retriever: DocumentRetriever instance (optional)
        """
        self.retriever = retriever
        if retriever is None:
            # Try to load existing index
            try:
                self.retriever = DocumentRetriever()
                self.retriever.load_index()
                print("✅ Document retriever loaded")
            except Exception as e:
                print(f"⚠️ Could not load document retriever: {e}")
                print("   Explanation will work without document citations")
    
    def generate_explanation(
        self,
        credit_score: int,
        risk_factors: List[str],
        loan_amount: int,
        farmer_name: str = "Farmer"
    ) -> Dict:
        """
        Generate comprehensive loan rejection explanation
        
        Args:
            credit_score: Farmer's credit score
            risk_factors: List of risk factors from ML model
            loan_amount: Requested loan amount
            farmer_name: Farmer's name
            
        Returns:
            Dictionary with explanation components
        """
        
        # Retrieve relevant documents for each risk factor
        policy_citations = []
        if self.retriever:
            for risk_factor in risk_factors:
                results = self.retriever.search(risk_factor, top_k=2)
                policy_citations.extend(results)
        
        # Generate main explanation
        explanation = self._generate_main_explanation(
            credit_score, risk_factors, loan_amount, farmer_name
        )
        
        # Add policy references
        policy_references = self._extract_policy_references(policy_citations)
        
        # Generate improvement suggestions
        improvement_tips = self._generate_improvement_tips(risk_factors, credit_score)
        
        # Identify relevant government schemes
        relevant_schemes = self._identify_schemes(risk_factors)
        
        return {
            'farmer_name': farmer_name,
            'loan_amount': loan_amount,
            'credit_score': credit_score,
            'decision': 'Rejected' if credit_score < 600 else 'Manual Review',
            'main_explanation': explanation,
            'policy_references': policy_references,
            'risk_factors_detail': self._detail_risk_factors(risk_factors),
            'improvement_tips': improvement_tips,
            'relevant_schemes': relevant_schemes,
            'reapply_timeline': self._calculate_reapply_timeline(credit_score),
            'tone': 'supportive'
        }
    
    def _generate_main_explanation(
        self,
        credit_score: int,
        risk_factors: List[str],
        loan_amount: int,
        farmer_name: str
    ) -> str:
        """
        Generate the main explanation text
        """
        
        explanation = f"Dear {farmer_name},\n\n"
        
        if credit_score < 600:
            explanation += "After careful review of your loan application for ₹{:,}, we regret to inform you that we are unable to approve your loan at this time.\n\n".format(loan_amount)
            
            explanation += "**Why was your loan not approved?**\n\n"
            explanation += f"Your current credit score is {credit_score}, which is below our minimum requirement of 600. "
            explanation += "This score is based on several factors:\n\n"
            
            for idx, factor in enumerate(risk_factors, 1):
                simple_explanation = self._translate_risk_factor(factor)
                explanation += f"{idx}. {simple_explanation}\n"
            
            explanation += "\n**This is not the end!**\n\n"
            explanation += "Many farmers improve their situation and successfully get loans. "
            explanation += "The good news is that all these factors can be improved over time. "
            explanation += "Below, we've provided specific steps you can take.\n"
            
        else:
            explanation += "Your loan application for ₹{:,} requires additional review.\n\n".format(loan_amount)
            explanation += f"Your credit score is {credit_score}, which is in our manual review range (600-699). "
            explanation += "This means your application will be reviewed by our loan officers who will consider additional factors.\n"
        
        return explanation
    
    def _translate_risk_factor(self, risk_factor: str) -> str:
        """
        Translate technical risk factor into farmer-friendly language
        """
        translations = {
            'EMI Payment Delays': "**Past loan payment delays**: You have missed or delayed loan payments in the past. This makes banks concerned about future payments.",
            
            'Poor Soil Health': "**Low soil quality**: Your soil health score is below the acceptable level. Poor soil reduces crop yield and income.",
            
            'High Weather Risk': "**Weather-related risks**: Your area is prone to droughts, floods, or extreme weather. This increases the risk of crop failure.",
            
            'Limited Irrigation': "**Lack of irrigation**: Your farm depends mainly on rainfall. Without proper irrigation, crops can fail in dry conditions.",
            
            'Multiple Past Loans': "**Too many existing loans**: You currently have several ongoing loans. Taking another loan may become difficult to manage.",
            
            'Small land size': "**Farm size**: Your farmland is smaller than the minimum requirement for this loan amount.",
            
            'Low crop yield': "**Below-average production**: Your farm's crop yield is lower than expected. Higher yields are needed to repay the loan."
        }
        
        for key, translation in translations.items():
            if key.lower() in risk_factor.lower():
                return translation
        
        return f"**{risk_factor}**: This factor affects your loan eligibility."
    
    def _extract_policy_references(self, citations: List[Dict]) -> List[Dict]:
        """
        Extract and format policy references from retrieved documents
        """
        references = []
        seen_sources = set()
        
        for citation in citations:
            if not citation:
                continue
            
            # Handle both metadata formats
            metadata = citation['metadata']
            source = metadata.get('source_file') or metadata.get('filename', 'Policy Document')
            
            # Avoid duplicates
            if source in seen_sources:
                continue
            seen_sources.add(source)
            
            # Extract document type and section
            doc_type = metadata['document_type']
            section = metadata.get('section', 'Main Content')
            
            # Get relevant excerpt
            text_snippet = citation['text'][:300] + "..." if len(citation['text']) > 300 else citation['text']
            
            references.append({
                'document_title': source.replace('.pdf', '').replace('.txt', '').replace('_', ' ').title(),
                'document_type': doc_type,
                'section': section,
                'excerpt': text_snippet,
                'relevance': citation.get('relevance', 'High')
            })
        
        return references[:3]  # Return top 3
    
    def _detail_risk_factors(self, risk_factors: List[str]) -> List[Dict]:
        """
        Provide detailed explanation for each risk factor
        """
        details = []
        
        for factor in risk_factors:
            detail = {
                'factor': factor,
                'simple_explanation': self._translate_risk_factor(factor),
                'impact': self._assess_impact(factor),
                'improvable': True,
                'priority': self._assess_priority(factor)
            }
            details.append(detail)
        
        return details
    
    def _assess_impact(self, risk_factor: str) -> str:
        """
        Assess the impact level of a risk factor
        """
        high_impact = ['emi', 'payment', 'delay', 'credit score']
        medium_impact = ['soil', 'weather', 'irrigation']
        
        factor_lower = risk_factor.lower()
        
        if any(keyword in factor_lower for keyword in high_impact):
            return 'High'
        elif any(keyword in factor_lower for keyword in medium_impact):
            return 'Medium'
        else:
            return 'Low'
    
    def _assess_priority(self, risk_factor: str) -> int:
        """
        Assess priority (1=highest, 3=lowest)
        """
        high_priority = ['emi', 'payment', 'delay']
        medium_priority = ['soil', 'irrigation']
        
        factor_lower = risk_factor.lower()
        
        if any(keyword in factor_lower for keyword in high_priority):
            return 1
        elif any(keyword in factor_lower for keyword in medium_priority):
            return 2
        else:
            return 3
    
    def _generate_improvement_tips(self, risk_factors: List[str], credit_score: int) -> List[Dict]:
        """
        Generate actionable improvement tips
        """
        tips = []
        
        # Always include credit score improvement if score is low
        if credit_score < 600:
            tips.append({
                'title': 'Improve Your Credit Score',
                'priority': 'High',
                'timeline': '6-12 months',
                'actions': [
                    'Pay all existing loan EMIs on time for the next 6-12 months',
                    'Clear any overdue payments immediately',
                    'Avoid taking new loans until your score improves',
                    'Consider a small Kisan Credit Card and repay it regularly',
                    'Check your credit report for errors and get them corrected'
                ]
            })
        
        # Risk factor specific tips
        for factor in risk_factors:
            factor_lower = factor.lower()
            
            if 'soil' in factor_lower:
                tips.append({
                    'title': 'Improve Soil Health',
                    'priority': 'Medium',
                    'timeline': '1-2 crop seasons',
                    'actions': [
                        'Get free soil testing from Soil Health Card scheme',
                        'Apply recommended organic fertilizers and compost',
                        'Practice crop rotation to restore soil nutrients',
                        'Use green manure crops like legumes'
                    ]
                })
            
            if 'irrigation' in factor_lower:
                tips.append({
                    'title': 'Improve Irrigation',
                    'priority': 'High',
                    'timeline': '1-2 seasons',
                    'actions': [
                        'Apply for PMKSY scheme (90% subsidy for drip irrigation)',
                        'Consider installing drip or sprinkler irrigation',
                        'Dig a farm pond for rainwater harvesting',
                        'Join farmer groups to share irrigation infrastructure'
                    ]
                })
            
            if 'weather' in factor_lower:
                tips.append({
                    'title': 'Protect Against Weather Risk',
                    'priority': 'High',
                    'timeline': 'Before next season',
                    'actions': [
                        'Get crop insurance under PMFBY (subsidized premiums)',
                        'Diversify crops to reduce dependency on single crop',
                        'Build protective structures (shade nets, poly houses)',
                        'Follow weather advisories and plan accordingly'
                    ]
                })
        
        # Always include financial stability tip
        tips.append({
            'title': 'Build Financial Stability',
            'priority': 'Medium',
            'timeline': 'Ongoing',
            'actions': [
                'Enroll in PM-KISAN for ₹6,000 annual income support',
                'Keep detailed records of all farming activities',
                'Save a portion of income regularly',
                'Consider allied activities (dairy, poultry) for additional income'
            ]
        })
        
        return tips[:5]  # Return top 5
    
    def _identify_schemes(self, risk_factors: List[str]) -> List[Dict]:
        """
        Identify relevant government schemes based on risk factors
        """
        schemes = []
        
        # Universal schemes
        schemes.append({
            'name': 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
            'benefit': '₹6,000 per year direct income support',
            'eligibility': 'All landholding farmers',
            'how_it_helps': 'Builds financial stability and improves creditworthiness',
            'link': 'https://pmkisan.gov.in',
            'priority': 'High'
        })
        
        # Risk-specific schemes
        for factor in risk_factors:
            factor_lower = factor.lower()
            
            if 'irrigation' in factor_lower:
                schemes.append({
                    'name': 'PMKSY (Pradhan Mantri Krishi Sinchayee Yojana)',
                    'benefit': '90% subsidy for drip/sprinkler irrigation',
                    'eligibility': 'All farmers',
                    'how_it_helps': 'Reduces weather dependency and increases yield',
                    'link': 'https://pmksy.gov.in',
                    'priority': 'High'
                })
            
            if 'weather' in factor_lower or 'crop' in factor_lower:
                schemes.append({
                    'name': 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
                    'benefit': 'Crop insurance at subsidized premium rates',
                    'eligibility': 'All farmers including tenant farmers',
                    'how_it_helps': 'Protects against crop loss, improves loan eligibility',
                    'link': 'https://pmfby.gov.in',
                    'priority': 'High'
                })
            
            if 'soil' in factor_lower:
                schemes.append({
                    'name': 'Soil Health Card Scheme',
                    'benefit': 'Free soil testing and recommendations',
                    'eligibility': 'All farmers',
                    'how_it_helps': 'Improves soil quality and crop yield',
                    'link': 'https://soilhealth.dac.gov.in',
                    'priority': 'Medium'
                })
            
            if 'emi' in factor_lower or 'payment' in factor_lower:
                schemes.append({
                    'name': 'Kisan Credit Card (KCC)',
                    'benefit': 'Low-interest credit up to ₹3 lakh',
                    'eligibility': 'Farmers with land ownership',
                    'how_it_helps': 'Start with small credit to build payment history',
                    'link': 'https://www.nabard.org/kcc.aspx',
                    'priority': 'High'
                })
        
        # Remove duplicates and return top 5
        unique_schemes = []
        seen_names = set()
        
        for scheme in schemes:
            if scheme['name'] not in seen_names:
                unique_schemes.append(scheme)
                seen_names.add(scheme['name'])
        
        return unique_schemes[:5]
    
    def _calculate_reapply_timeline(self, credit_score: int) -> Dict:
        """
        Calculate when farmer can reapply
        """
        if credit_score < 500:
            return {
                'months': 12,
                'message': 'Focus on fundamental improvements for 12 months',
                'milestones': [
                    'Month 1-3: Clear all overdue payments',
                    'Month 4-6: Build consistent payment history',
                    'Month 7-9: Implement farm improvements',
                    'Month 10-12: Gather documents for reapplication'
                ]
            }
        elif credit_score < 600:
            return {
                'months': 6,
                'message': 'Work on key improvements for 6 months',
                'milestones': [
                    'Month 1-2: Address priority issues',
                    'Month 3-4: Show consistent improvement',
                    'Month 5-6: Prepare for reapplication'
                ]
            }
        else:
            return {
                'months': 3,
                'message': 'Minor improvements needed, reapply in 3 months',
                'milestones': [
                    'Month 1: Address specific concerns',
                    'Month 2: Gather additional documents',
                    'Month 3: Reapply with updated information'
                ]
            }
    
    def generate_friendly_summary(self, explanation: Dict) -> str:
        """
        Generate a concise, friendly summary for chatbot/SMS
        """
        summary = f"🌾 Hello {explanation['farmer_name']},\n\n"
        
        summary += f"Your loan application for ₹{explanation['loan_amount']:,} needs some improvements before we can approve it.\n\n"
        
        summary += "📋 **Main Issues:**\n"
        for idx, detail in enumerate(explanation['risk_factors_detail'][:3], 1):
            summary += f"{idx}. {detail['factor']}\n"
        
        summary += f"\n✅ **Good News:** You can reapply in {explanation['reapply_timeline']['months']} months!\n\n"
        
        summary += "🎯 **Top Actions:**\n"
        for tip in explanation['improvement_tips'][:2]:
            summary += f"• {tip['title']} ({tip['timeline']})\n"
        
        summary += "\n💰 **Schemes That Can Help:**\n"
        for scheme in explanation['relevant_schemes'][:2]:
            summary += f"• {scheme['name']}\n"
        
        summary += "\n📞 Need help? Call Kisan Call Centre: 1800-180-1551\n"
        
        return summary


# Example usage
if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("🤖 AI Explanation Generator - Demo")
    print("=" * 60)
    
    # Initialize generator
    generator = AIExplanationGenerator()
    
    # Example: Generate explanation
    explanation = generator.generate_explanation(
        credit_score=560,
        risk_factors=[
            'EMI Payment Delays',
            'Poor Soil Health',
            'Limited Irrigation'
        ],
        loan_amount=100000,
        farmer_name='Ramesh Kumar'
    )
    
    print("\n📄 Generated Explanation:\n")
    print(explanation['main_explanation'])
    
    print("\n\n📚 Policy References:")
    for ref in explanation['policy_references']:
        print(f"\n- {ref['document_title']}")
        print(f"  Type: {ref['document_type']}")
        print(f"  Section: {ref['section']}")
    
    print("\n\n🎯 Improvement Tips:")
    for tip in explanation['improvement_tips']:
        print(f"\n- {tip['title']} ({tip['priority']} priority, {tip['timeline']})")
        for action in tip['actions'][:2]:
            print(f"  • {action}")
    
    print("\n\n💰 Relevant Schemes:")
    for scheme in explanation['relevant_schemes']:
        print(f"\n- {scheme['name']}")
        print(f"  {scheme['benefit']}")
    
    print("\n\n📱 Friendly Summary:")
    print(generator.generate_friendly_summary(explanation))
    
    print("\n" + "=" * 60)
    print("✅ Demo complete!")
