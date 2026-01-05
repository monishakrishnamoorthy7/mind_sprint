"""
Professional PDF Report Generator for Loan Rejection Explanations
Creates multi-page PDF reports with structured sections
Uses ReportLab for professional formatting
"""

from reportlab.lib.pagesizes import A4, letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Image, KeepTogether
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from datetime import datetime
import os


class ProfessionalPDFGenerator:
    """
    Generate professional multi-page PDF reports for loan rejection explanations
    """
    
    def __init__(self):
        """Initialize PDF generator with styles"""
        self.styles = getSampleStyleSheet()
        self._setup_custom_styles()
    
    def _setup_custom_styles(self):
        """Setup custom paragraph styles"""
        
        # Title style
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#2E7D32'),
            spaceAfter=12,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        ))
        
        # Section heading style
        self.styles.add(ParagraphStyle(
            name='SectionHeading',
            parent=self.styles['Heading2'],
            fontSize=16,
            textColor=colors.HexColor('#1976D2'),
            spaceBefore=16,
            spaceAfter=10,
            fontName='Helvetica-Bold'
        ))
        
        # Subsection style
        self.styles.add(ParagraphStyle(
            name='SubSection',
            parent=self.styles['Heading3'],
            fontSize=13,
            textColor=colors.HexColor('#2E7D32'),
            spaceBefore=10,
            spaceAfter=6,
            fontName='Helvetica-Bold'
        ))
        
        # Bullet point style
        self.styles.add(ParagraphStyle(
            name='BulletText',
            parent=self.styles['BodyText'],
            fontSize=10,
            leading=14,
            leftIndent=20,
            bulletIndent=10,
            spaceAfter=6
        ))
        
        # Important note style
        self.styles.add(ParagraphStyle(
            name='ImportantNote',
            parent=self.styles['BodyText'],
            fontSize=11,
            textColor=colors.HexColor('#D32F2F'),
            fontName='Helvetica-Bold',
            spaceBefore=8,
            spaceAfter=8
        ))
        
        # Success tip style
        self.styles.add(ParagraphStyle(
            name='SuccessTip',
            parent=self.styles['BodyText'],
            fontSize=11,
            textColor=colors.HexColor('#2E7D32'),
            fontName='Helvetica-Bold',
            spaceBefore=8,
            spaceAfter=8
        ))
    
    def generate_report(self, explanation_data: dict, output_path: str):
        """
        Generate complete PDF report
        
        Args:
            explanation_data: Dictionary with all explanation components
            output_path: Path to save PDF file
        """
        
        # Create document
        doc = SimpleDocTemplate(
            output_path,
            pagesize=A4,
            rightMargin=0.75*inch,
            leftMargin=0.75*inch,
            topMargin=0.75*inch,
            bottomMargin=0.75*inch
        )
        
        # Build content
        story = []
        
        # Add sections
        story.extend(self._section_header(explanation_data))
        story.append(Spacer(1, 0.3*inch))
        
        story.extend(self._section_farmer_info(explanation_data))
        story.append(Spacer(1, 0.2*inch))
        
        story.extend(self._section_loan_summary(explanation_data))
        story.append(Spacer(1, 0.2*inch))
        
        story.extend(self._section_decision(explanation_data))
        story.append(PageBreak())
        
        story.extend(self._section_rejection_reasons(explanation_data))
        story.append(Spacer(1, 0.2*inch))
        
        story.extend(self._section_policy_proof(explanation_data))
        story.append(PageBreak())
        
        story.extend(self._section_govt_schemes(explanation_data))
        story.append(PageBreak())
        
        story.extend(self._section_improvement_tips(explanation_data))
        story.append(Spacer(1, 0.2*inch))
        
        story.extend(self._section_reapply_info(explanation_data))
        story.append(Spacer(1, 0.2*inch))
        
        story.extend(self._section_footer())
        
        # Build PDF
        doc.build(story)
        print(f"✅ PDF generated: {output_path}")
    
    def _section_header(self, data: dict) -> list:
        """Generate header section"""
        elements = []
        
        # Title
        elements.append(Paragraph(
            "🌾 Agro Credex",
            self.styles['CustomTitle']
        ))
        
        elements.append(Paragraph(
            "Loan Application Decision Letter",
            self.styles['Heading2']
        ))
        
        elements.append(Spacer(1, 0.1*inch))
        
        # Date
        elements.append(Paragraph(
            f"Date: {datetime.now().strftime('%B %d, %Y')}",
            self.styles['Normal']
        ))
        
        return elements
    
    def _section_farmer_info(self, data: dict) -> list:
        """Generate farmer information section"""
        elements = []
        
        elements.append(Paragraph(
            "📄 Farmer Information",
            self.styles['SectionHeading']
        ))
        
        # Create table for farmer details
        farmer_data = [
            ['Farmer Name:', data.get('farmer_name', 'N/A')],
            ['Loan Amount Requested:', f"₹{data.get('loan_amount', 0):,}"],
            ['Credit Score:', str(data.get('credit_score', 0))],
        ]
        
        table = Table(farmer_data, colWidths=[2*inch, 4*inch])
        table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#1976D2')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        
        elements.append(table)
        
        return elements
    
    def _section_loan_summary(self, data: dict) -> list:
        """Generate loan summary section"""
        elements = []
        
        elements.append(Paragraph(
            "📋 Loan Application Summary",
            self.styles['SectionHeading']
        ))
        
        elements.append(Paragraph(
            f"This letter provides detailed information about your loan application decision "
            f"and guidance on how to improve your eligibility for future applications.",
            self.styles['BodyText']
        ))
        
        return elements
    
    def _section_decision(self, data: dict) -> list:
        """Generate decision section"""
        elements = []
        
        decision = data.get('decision', 'Rejected')
        credit_score = data.get('credit_score', 0)
        
        elements.append(Paragraph(
            "⚖️ Loan Decision",
            self.styles['SectionHeading']
        ))
        
        # Decision box
        decision_text = f"<b>Status: {decision.upper()}</b>"
        
        if decision == 'Rejected':
            decision_para = Paragraph(decision_text, self.styles['ImportantNote'])
        else:
            decision_para = Paragraph(decision_text, self.styles['Normal'])
        
        # Create colored box
        decision_data = [[decision_para]]
        decision_table = Table(decision_data, colWidths=[6*inch])
        
        if decision == 'Rejected':
            bg_color = colors.HexColor('#FFEBEE')
            border_color = colors.HexColor('#D32F2F')
        else:
            bg_color = colors.HexColor('#FFF9C4')
            border_color = colors.HexColor('#F57C00')
        
        decision_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), bg_color),
            ('BOX', (0, 0), (-1, -1), 2, border_color),
            ('PADDING', (0, 0), (-1, -1), 12),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ]))
        
        elements.append(decision_table)
        elements.append(Spacer(1, 0.2*inch))
        
        # Main explanation
        elements.append(Paragraph(
            data.get('main_explanation', ''),
            self.styles['BodyText']
        ))
        
        return elements
    
    def _section_rejection_reasons(self, data: dict) -> list:
        """Generate rejection reasons section"""
        elements = []
        
        elements.append(Paragraph(
            "❌ Why Was Your Loan Not Approved?",
            self.styles['SectionHeading']
        ))
        
        elements.append(Paragraph(
            "We carefully reviewed your application. Here are the specific reasons:",
            self.styles['BodyText']
        ))
        
        elements.append(Spacer(1, 0.1*inch))
        
        # List each risk factor
        for idx, detail in enumerate(data.get('risk_factors_detail', []), 1):
            # Factor title
            elements.append(Paragraph(
                f"<b>{idx}. {detail['factor']}</b> (Impact: {detail['impact']})",
                self.styles['SubSection']
            ))
            
            # Simple explanation
            elements.append(Paragraph(
                detail['simple_explanation'],
                self.styles['BodyText']
            ))
            
            # Priority indicator
            priority_text = "High Priority" if detail['priority'] == 1 else "Medium Priority" if detail['priority'] == 2 else "Low Priority"
            elements.append(Paragraph(
                f"<i>Priority for improvement: {priority_text}</i>",
                self.styles['Normal']
            ))
            
            elements.append(Spacer(1, 0.15*inch))
        
        return elements
    
    def _section_policy_proof(self, data: dict) -> list:
        """Generate policy proof section"""
        elements = []
        
        elements.append(Paragraph(
            "📚 Banking Policy References",
            self.styles['SectionHeading']
        ))
        
        elements.append(Paragraph(
            "This decision is based on official banking guidelines and regulations:",
            self.styles['BodyText']
        ))
        
        elements.append(Spacer(1, 0.1*inch))
        
        # List policy references
        for ref in data.get('policy_references', []):
            elements.append(Paragraph(
                f"<b>{ref['document_title']}</b>",
                self.styles['SubSection']
            ))
            
            elements.append(Paragraph(
                f"Document Type: {ref['document_type']}",
                self.styles['Normal']
            ))
            
            elements.append(Paragraph(
                f"Section: {ref['section']}",
                self.styles['Normal']
            ))
            
            elements.append(Paragraph(
                f"<i>{ref['excerpt']}</i>",
                self.styles['BodyText']
            ))
            
            elements.append(Spacer(1, 0.15*inch))
        
        return elements
    
    def _section_govt_schemes(self, data: dict) -> list:
        """Generate government schemes section"""
        elements = []
        
        elements.append(Paragraph(
            "💰 Government Schemes That Can Help You",
            self.styles['SectionHeading']
        ))
        
        elements.append(Paragraph(
            "You can apply for these government schemes to improve your situation:",
            self.styles['BodyText']
        ))
        
        elements.append(Spacer(1, 0.1*inch))
        
        # List schemes
        for idx, scheme in enumerate(data.get('relevant_schemes', []), 1):
            elements.append(Paragraph(
                f"<b>{idx}. {scheme['name']}</b>",
                self.styles['SubSection']
            ))
            
            elements.append(Paragraph(
                f"<b>Benefit:</b> {scheme['benefit']}",
                self.styles['BodyText']
            ))
            
            elements.append(Paragraph(
                f"<b>Eligibility:</b> {scheme['eligibility']}",
                self.styles['BodyText']
            ))
            
            elements.append(Paragraph(
                f"<b>How it helps:</b> {scheme['how_it_helps']}",
                self.styles['BodyText']
            ))
            
            elements.append(Paragraph(
                f"<b>Apply at:</b> <link href='{scheme['link']}'>{scheme['link']}</link>",
                self.styles['Normal']
            ))
            
            elements.append(Spacer(1, 0.15*inch))
        
        return elements
    
    def _section_improvement_tips(self, data: dict) -> list:
        """Generate improvement tips section"""
        elements = []
        
        elements.append(Paragraph(
            "🎯 Steps to Improve Your Credit Score",
            self.styles['SectionHeading']
        ))
        
        elements.append(Paragraph(
            "Follow these steps to improve your eligibility for future loans:",
            self.styles['BodyText']
        ))
        
        elements.append(Spacer(1, 0.1*inch))
        
        # List improvement tips
        for idx, tip in enumerate(data.get('improvement_tips', []), 1):
            elements.append(Paragraph(
                f"<b>Step {idx}: {tip['title']}</b>",
                self.styles['SubSection']
            ))
            
            elements.append(Paragraph(
                f"Priority: {tip['priority']} | Timeline: {tip['timeline']}",
                self.styles['Normal']
            ))
            
            elements.append(Paragraph(
                "<b>Actions to take:</b>",
                self.styles['Normal']
            ))
            
            # List actions as bullets
            for action in tip['actions']:
                elements.append(Paragraph(
                    f"• {action}",
                    self.styles['BulletText']
                ))
            
            elements.append(Spacer(1, 0.15*inch))
        
        return elements
    
    def _section_reapply_info(self, data: dict) -> list:
        """Generate reapply information section"""
        elements = []
        
        elements.append(Paragraph(
            "📞 What You Can Do Next",
            self.styles['SectionHeading']
        ))
        
        reapply = data.get('reapply_timeline', {})
        
        elements.append(Paragraph(
            f"<b>When Can You Reapply?</b>",
            self.styles['SubSection']
        ))
        
        elements.append(Paragraph(
            f"You can reapply for a loan after <b>{reapply.get('months', 6)} months</b> "
            f"once you have improved the areas mentioned above.",
            self.styles['BodyText']
        ))
        
        elements.append(Paragraph(
            f"<i>{reapply.get('message', '')}</i>",
            self.styles['Normal']
        ))
        
        elements.append(Spacer(1, 0.15*inch))
        
        # Milestones
        elements.append(Paragraph(
            "<b>Improvement Milestones:</b>",
            self.styles['Normal']
        ))
        
        for milestone in reapply.get('milestones', []):
            elements.append(Paragraph(
                f"• {milestone}",
                self.styles['BulletText']
            ))
        
        elements.append(Spacer(1, 0.2*inch))
        
        # Contact information
        elements.append(Paragraph(
            "<b>Need Help? Contact Us:</b>",
            self.styles['SubSection']
        ))
        
        contact_data = [
            ['Kisan Call Centre (Toll-Free):', '1800-180-1551'],
            ['Operating Hours:', '24x7, 22 Indian languages'],
            ['Local Office:', 'Visit your nearest bank branch or agricultural department'],
        ]
        
        contact_table = Table(contact_data, colWidths=[2.5*inch, 3.5*inch])
        contact_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        
        elements.append(contact_table)
        
        return elements
    
    def _section_footer(self) -> list:
        """Generate footer section"""
        elements = []
        
        elements.append(Spacer(1, 0.3*inch))
        
        # Encouragement box
        encouragement = Paragraph(
            "<b>💚 We Want to Help You Succeed!</b><br/><br/>"
            "This is not the end. Many farmers improve their eligibility by following these steps. "
            "We look forward to helping you achieve your farming goals.",
            self.styles['SuccessTip']
        )
        
        box_data = [[encouragement]]
        box_table = Table(box_data, colWidths=[6*inch])
        box_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#E8F5E9')),
            ('BOX', (0, 0), (-1, -1), 2, colors.HexColor('#2E7D32')),
            ('PADDING', (0, 0), (-1, -1), 12),
        ]))
        
        elements.append(box_table)
        
        return elements


# Example usage
if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("📄 PDF Generator - Demo")
    print("=" * 60)
    
    # Sample data
    sample_data = {
        'farmer_name': 'Ramesh Kumar',
        'loan_amount': 100000,
        'credit_score': 560,
        'decision': 'Rejected',
        'main_explanation': 'After careful review of your loan application, we regret to inform you that we are unable to approve your loan at this time. Your current credit score is 560, which is below our minimum requirement of 600.',
        'risk_factors_detail': [
            {
                'factor': 'Past EMI Delays',
                'simple_explanation': 'You have delayed loan payments more than 3 times in the past.',
                'impact': 'High',
                'priority': 1
            },
            {
                'factor': 'Poor Soil Health',
                'simple_explanation': 'Your soil health score is below the acceptable level.',
                'impact': 'Medium',
                'priority': 2
            }
        ],
        'policy_references': [
            {
                'document_title': 'RBI Master Circular on Agricultural Lending',
                'document_type': 'RBI Guideline',
                'section': 'Section 4.1',
                'excerpt': 'More than 3 EMI delays indicate high default risk...'
            }
        ],
        'relevant_schemes': [
            {
                'name': 'PM-KISAN',
                'benefit': '₹6,000 per year',
                'eligibility': 'All farmers',
                'how_it_helps': 'Builds financial stability',
                'link': 'https://pmkisan.gov.in'
            }
        ],
        'improvement_tips': [
            {
                'title': 'Improve Credit Score',
                'priority': 'High',
                'timeline': '6-12 months',
                'actions': [
                    'Pay EMIs on time',
                    'Clear overdue payments'
                ]
            }
        ],
        'reapply_timeline': {
            'months': 6,
            'message': 'Work on key improvements',
            'milestones': [
                'Month 1-2: Address priority issues',
                'Month 3-4: Show improvement',
                'Month 5-6: Reapply'
            ]
        }
    }
    
    # Generate PDF
    generator = ProfessionalPDFGenerator()
    generator.generate_report(sample_data, 'sample_loan_rejection.pdf')
    
    print("\n✅ Sample PDF generated: sample_loan_rejection.pdf")
    print("=" * 60)
