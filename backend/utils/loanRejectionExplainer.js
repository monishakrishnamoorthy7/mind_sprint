/* eslint-disable */
/**
 * Loan Rejection Explanation Generator
 * Generates farmer-friendly explanations with policy references and actionable suggestions
 */

/**
 * Government Schemes Database
 * Categorized by farmer situations and needs
 */
const governmentSchemes = {
  lowCreditScore: [
    {
      name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
      description: "Direct income support of ₹6000 per year in three installments",
      eligibility: "All landholding farmers",
      benefit: "Build financial stability while improving credit",
      link: "https://pmkisan.gov.in"
    },
    {
      name: "KCC (Kisan Credit Card)",
      description: "Low-interest credit for agricultural needs up to ₹3 lakh",
      eligibility: "Farmers with land ownership or tenant farmers",
      benefit: "Start with smaller credit limit to build credit history",
      link: "https://www.nabard.org/kcc.aspx"
    }
  ],
  
  smallLandholding: [
    {
      name: "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
      description: "Crop insurance at subsidized premium rates",
      eligibility: "All farmers including sharecroppers and tenant farmers",
      benefit: "Protects against crop loss, improves loan eligibility",
      link: "https://pmfby.gov.in"
    },
    {
      name: "Paramparagat Krishi Vikas Yojana (PKVY)",
      description: "₹50,000 per hectare for 3 years for organic farming",
      eligibility: "Farmers willing to adopt organic farming",
      benefit: "Increase land productivity and value",
      link: "https://pgsindia-ncof.gov.in"
    }
  ],
  
  poorSoilHealth: [
    {
      name: "Soil Health Card Scheme",
      description: "Free soil testing and recommendations",
      eligibility: "All farmers",
      benefit: "Improve soil quality with expert guidance",
      link: "https://soilhealth.dac.gov.in"
    },
    {
      name: "National Mission for Sustainable Agriculture (NMSA)",
      description: "Financial assistance for soil conservation and improvement",
      eligibility: "Farmers in degraded areas",
      benefit: "Restore soil health with government support",
      link: "https://agricoop.nic.in"
    }
  ],
  
  weatherRisk: [
    {
      name: "PMFBY (Crop Insurance)",
      description: "Weather-based crop insurance",
      eligibility: "All farmers",
      benefit: "Protects against weather-related crop losses",
      link: "https://pmfby.gov.in"
    },
    {
      name: "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
      description: "Support for micro-irrigation and water conservation",
      eligibility: "Farmers in water-stressed areas",
      benefit: "Reduce dependency on rainfall",
      link: "https://pmksy.gov.in"
    }
  ],
  
  lackOfIrrigation: [
    {
      name: "PMKSY (Pradhan Mantri Krishi Sinchayee Yojana)",
      description: "90% subsidy for drip/sprinkler irrigation",
      eligibility: "All farmers",
      benefit: "Improve irrigation and crop yield",
      link: "https://pmksy.gov.in"
    },
    {
      name: "Micro Irrigation Fund (MIF)",
      description: "NABARD funding for irrigation projects",
      eligibility: "Farmers and FPOs",
      benefit: "Access affordable irrigation infrastructure",
      link: "https://www.nabard.org"
    }
  ],
  
  emiDelays: [
    {
      name: "Interest Subvention Scheme",
      description: "2% interest subvention on agricultural loans",
      eligibility: "Farmers with loans up to ₹3 lakh",
      benefit: "Reduces loan burden and EMI amount",
      link: "https://www.nabard.org"
    },
    {
      name: "Debt Restructuring",
      description: "Reschedule loan repayment with extended tenure",
      eligibility: "Farmers facing temporary financial difficulties",
      benefit: "Reduce monthly EMI burden",
      link: "Contact your bank for details"
    }
  ],
  
  general: [
    {
      name: "PM-KISAN",
      description: "₹6000 annual direct income support",
      eligibility: "All landholding farmers",
      benefit: "Regular income support",
      link: "https://pmkisan.gov.in"
    },
    {
      name: "e-NAM (National Agriculture Market)",
      description: "Online trading platform for agricultural commodities",
      eligibility: "All farmers",
      benefit: "Get better prices for your produce",
      link: "https://www.enam.gov.in"
    },
    {
      name: "Agricultural Training Programs",
      description: "Free training on modern farming techniques",
      eligibility: "All farmers",
      benefit: "Learn techniques to increase productivity",
      link: "Contact local KVK (Krishi Vigyan Kendra)"
    }
  ]
};

/**
 * Policy references for different rejection reasons
 */
const policyReferences = {
  creditScore: {
    document: "RBI Master Circular on Agricultural Lending",
    section: "Section 3.2 - Credit Assessment Guidelines",
    rule: "Minimum credit score of 600 required for agricultural loans above ₹50,000",
    explanation: "Banks must assess creditworthiness based on past repayment behavior, existing debt burden, and financial stability."
  },
  
  emiDelays: {
    document: "NABARD Guidelines for Agricultural Credit",
    section: "Section 4.1 - Loan Repayment Assessment",
    rule: "More than 3 EMI delays in past loans indicate high default risk",
    explanation: "Regular EMI delays suggest potential difficulty in managing loan repayments, affecting future loan eligibility."
  },
  
  landSize: {
    document: "Bank Loan Policy for Small Farmers",
    section: "Section 2.3 - Minimum Land Requirements",
    rule: "Minimum 0.5 acres for unsecured loans, 1 acre for larger loans",
    explanation: "Land size affects loan repayment capacity as it determines production potential and collateral value."
  },
  
  soilHealth: {
    document: "Agricultural Lending Standards",
    section: "Section 5.2 - Land Quality Assessment",
    rule: "Minimum soil health index of 40/100 required",
    explanation: "Soil health directly impacts crop productivity and farmer's ability to generate income for loan repayment."
  },
  
  weatherRisk: {
    document: "Agricultural Risk Assessment Guidelines",
    section: "Section 6.1 - Environmental Risk Factors",
    rule: "High weather risk areas require additional risk mitigation measures",
    explanation: "Areas prone to droughts, floods, or extreme weather pose higher crop failure risks."
  },
  
  irrigation: {
    document: "Crop Loan Assessment Criteria",
    section: "Section 3.4 - Irrigation Infrastructure",
    rule: "Reliable irrigation source required for loans above ₹1 lakh",
    explanation: "Adequate irrigation ensures consistent crop production regardless of rainfall patterns."
  },
  
  pastLoans: {
    document: "Credit History Assessment Guidelines",
    section: "Section 2.5 - Multiple Loan Assessment",
    rule: "Too many active loans indicate over-leveraging",
    explanation: "Multiple concurrent loans increase financial burden and default probability."
  },
  
  yield: {
    document: "Agricultural Productivity Assessment",
    section: "Section 4.3 - Yield Standards",
    rule: "Minimum yield per acre required to ensure loan repayment capacity",
    explanation: "Low crop yields suggest insufficient income generation for loan servicing."
  }
};

/**
 * Generate farmer-friendly explanation from risk factors
 */
function generateSimpleExplanation(riskFactors, creditScore) {
  const explanations = [];
  
  if (creditScore < 600) {
    explanations.push({
      issue: "Credit Score is Low",
      simple: `Your credit score is ${creditScore}, which is below the minimum requirement of 600.`,
      impact: "This indicates past difficulties in managing loans or payments.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('High EMI delay count')) {
    explanations.push({
      issue: "Past EMI Delays",
      simple: "You have delayed loan payments more than 3 times in the past.",
      impact: "This raises concerns about your ability to repay the new loan on time.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('Small land size')) {
    explanations.push({
      issue: "Small Farm Size",
      simple: "Your farmland size is smaller than the minimum requirement.",
      impact: "Smaller land means limited production capacity to generate income for loan repayment.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('Poor soil health')) {
    explanations.push({
      issue: "Low Soil Quality",
      simple: "Your soil health score is below the acceptable level.",
      impact: "Poor soil reduces crop yield and your earning potential.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('High weather risk')) {
    explanations.push({
      issue: "Weather Risk in Your Area",
      simple: "Your region faces high weather-related risks (drought, floods, etc.).",
      impact: "This increases the chance of crop failure and difficulty in loan repayment.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('No/poor irrigation')) {
    explanations.push({
      issue: "Inadequate Irrigation",
      simple: "Your farm lacks proper irrigation facilities.",
      impact: "Dependence on rainfall alone makes crop production unreliable.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('Too many active loans')) {
    explanations.push({
      issue: "Multiple Active Loans",
      simple: "You already have several ongoing loans.",
      impact: "Taking another loan may become too difficult to manage financially.",
      canFix: true
    });
  }
  
  if (riskFactors.includes('Low crop yield')) {
    explanations.push({
      issue: "Below Average Crop Yield",
      simple: "Your farm's crop production is lower than expected.",
      impact: "Low yields mean less income to repay the loan.",
      canFix: true
    });
  }
  
  return explanations;
}

/**
 * Get relevant government schemes based on risk factors
 */
function getRelevantSchemes(riskFactors, creditScore) {
  const schemes = new Set();
  
  // Add schemes based on risk factors
  if (creditScore < 600) {
    governmentSchemes.lowCreditScore.forEach(s => schemes.add(s));
  }
  
  if (riskFactors.includes('High EMI delay count')) {
    governmentSchemes.emiDelays.forEach(s => schemes.add(s));
  }
  
  if (riskFactors.includes('Small land size')) {
    governmentSchemes.smallLandholding.forEach(s => schemes.add(s));
  }
  
  if (riskFactors.includes('Poor soil health')) {
    governmentSchemes.poorSoilHealth.forEach(s => schemes.add(s));
  }
  
  if (riskFactors.includes('High weather risk')) {
    governmentSchemes.weatherRisk.forEach(s => schemes.add(s));
  }
  
  if (riskFactors.includes('No/poor irrigation')) {
    governmentSchemes.lackOfIrrigation.forEach(s => schemes.add(s));
  }
  
  // Always include general schemes
  governmentSchemes.general.slice(0, 2).forEach(s => schemes.add(s));
  
  return Array.from(schemes).slice(0, 5); // Limit to top 5 schemes
}

/**
 * Get policy references based on primary rejection reason
 */
function getPolicyReference(riskFactors, creditScore) {
  // Prioritize based on most critical factor
  if (creditScore < 600) {
    return policyReferences.creditScore;
  }
  
  if (riskFactors.includes('High EMI delay count')) {
    return policyReferences.emiDelays;
  }
  
  if (riskFactors.includes('Small land size')) {
    return policyReferences.landSize;
  }
  
  if (riskFactors.includes('Poor soil health')) {
    return policyReferences.soilHealth;
  }
  
  if (riskFactors.includes('High weather risk')) {
    return policyReferences.weatherRisk;
  }
  
  if (riskFactors.includes('No/poor irrigation')) {
    return policyReferences.irrigation;
  }
  
  if (riskFactors.includes('Too many active loans')) {
    return policyReferences.pastLoans;
  }
  
  if (riskFactors.includes('Low crop yield')) {
    return policyReferences.yield;
  }
  
  // Default
  return policyReferences.creditScore;
}

/**
 * Generate improvement steps based on rejection reasons
 */
function generateImprovementSteps(riskFactors, creditScore) {
  const steps = [];
  
  if (creditScore < 600) {
    steps.push({
      step: "Improve Your Credit Score",
      actions: [
        "Pay all existing loan EMIs on time for the next 6-12 months",
        "Clear any overdue payments immediately",
        "Avoid taking new loans until credit improves",
        "Consider taking a small Kisan Credit Card (KCC) and repaying it regularly",
        "Check your credit report for errors and get them corrected"
      ],
      timeline: "6-12 months",
      impact: "High - Will significantly improve loan eligibility"
    });
  }
  
  if (riskFactors.includes('High EMI delay count')) {
    steps.push({
      step: "Build Better Payment History",
      actions: [
        "Set up automatic EMI payments to avoid missing due dates",
        "Keep a buffer amount in your bank account for EMIs",
        "Contact your bank if facing difficulties - they may restructure your loan",
        "Maintain consistent on-time payments for at least 6 months"
      ],
      timeline: "6-12 months",
      impact: "High - Shows improved financial discipline"
    });
  }
  
  if (riskFactors.includes('Poor soil health')) {
    steps.push({
      step: "Improve Soil Quality",
      actions: [
        "Get free soil testing from Soil Health Card scheme",
        "Apply recommended organic fertilizers and compost",
        "Practice crop rotation to restore soil nutrients",
        "Use green manure crops like legumes",
        "Apply for government schemes for soil improvement"
      ],
      timeline: "1-2 crop seasons",
      impact: "Medium - Will increase crop yield and loan eligibility"
    });
  }
  
  if (riskFactors.includes('No/poor irrigation')) {
    steps.push({
      step: "Improve Irrigation Facilities",
      actions: [
        "Apply for PMKSY scheme (90% subsidy for drip irrigation)",
        "Consider installing drip or sprinkler irrigation",
        "Dig a farm pond for rainwater harvesting",
        "Join farmer groups to share irrigation infrastructure",
        "Explore bore well or open well options"
      ],
      timeline: "1-2 seasons",
      impact: "High - Significantly reduces weather dependency"
    });
  }
  
  if (riskFactors.includes('Small land size')) {
    steps.push({
      step: "Increase Farm Productivity",
      actions: [
        "Adopt high-yielding crop varieties",
        "Practice intensive farming methods",
        "Consider value-added crops (vegetables, fruits)",
        "Take up allied activities (poultry, dairy, beekeeping)",
        "Join Farmer Producer Organizations (FPO) for better resources"
      ],
      timeline: "2-3 crop seasons",
      impact: "Medium - Increases income without expanding land"
    });
  }
  
  if (riskFactors.includes('High weather risk')) {
    steps.push({
      step: "Mitigate Weather Risks",
      actions: [
        "Get crop insurance under PMFBY (subsidized premiums)",
        "Diversify crops to reduce dependency on single crop",
        "Build protective structures (shade nets, poly houses)",
        "Follow weather advisories and plan accordingly",
        "Create water storage facilities for dry periods"
      ],
      timeline: "Before next season",
      impact: "High - Protects against unpredictable weather"
    });
  }
  
  if (riskFactors.includes('Too many active loans')) {
    steps.push({
      step: "Reduce Debt Burden",
      actions: [
        "Focus on repaying existing loans before applying for new ones",
        "Consider debt consolidation to reduce number of loans",
        "Speak to your bank about loan restructuring options",
        "Prioritize clearing high-interest loans first",
        "Create a debt repayment plan with timeline"
      ],
      timeline: "12-24 months",
      impact: "High - Reduces financial stress and improves creditworthiness"
    });
  }
  
  if (riskFactors.includes('Low crop yield')) {
    steps.push({
      step: "Increase Crop Productivity",
      actions: [
        "Get training from local Krishi Vigyan Kendra (KVK)",
        "Use certified quality seeds",
        "Follow proper fertilizer application as per soil test",
        "Implement integrated pest management",
        "Adopt modern farming techniques and best practices"
      ],
      timeline: "2-3 crop seasons",
      impact: "High - Directly increases farm income"
    });
  }
  
  // General advice always included
  steps.push({
    step: "Build Financial Stability",
    actions: [
      "Enroll in PM-KISAN for ₹6000 annual income support",
      "Keep detailed records of all farming activities and expenses",
      "Open a bank account and maintain regular transactions",
      "Save a portion of income regularly",
      "Consider crop insurance to protect against losses"
    ],
    timeline: "Ongoing",
    impact: "Medium - Creates long-term financial foundation"
  });
  
  return steps.slice(0, 5); // Return top 5 most relevant steps
}

/**
 * Main function to generate complete rejection explanation
 */
function generateRejectionExplanation(farmerData, loanData, mlResult) {
  const explanation = {
    // Section 1: Farmer & Loan Details
    farmerDetails: {
      name: farmerData.name || "N/A",
      farmerId: farmerData._id || farmerData.id || "N/A",
      phone: farmerData.phone || "N/A",
      village: farmerData.village || "N/A",
      district: farmerData.district || "N/A",
      state: farmerData.state || "N/A"
    },
    
    loanDetails: {
      requestedAmount: loanData.requestedAmount || loanData.loanAmount || 0,
      purpose: loanData.purpose || "Agricultural purposes",
      appliedDate: loanData.appliedDate || new Date().toISOString(),
      loanId: loanData._id || loanData.id || "N/A"
    },
    
    // Section 2: Loan Decision Summary
    decisionSummary: {
      status: mlResult.loan_decision || "Rejected",
      creditScore: mlResult.credit_score || 0,
      riskLevel: mlResult.risk_level || "High",
      confidence: mlResult.confidence || 0,
      dateEvaluated: new Date().toISOString()
    },
    
    // Section 3: Reason for Rejection (Simple & Clear)
    rejectionReasons: generateSimpleExplanation(
      mlResult.risk_factors || [],
      mlResult.credit_score || 0
    ),
    
    // Section 4: Policy Proof
    policyProof: getPolicyReference(
      mlResult.risk_factors || [],
      mlResult.credit_score || 0
    ),
    
    // Section 5: Eligible Government Schemes
    eligibleSchemes: getRelevantSchemes(
      mlResult.risk_factors || [],
      mlResult.credit_score || 0
    ),
    
    // Section 6: Steps to Improve Credit Score
    improvementSteps: generateImprovementSteps(
      mlResult.risk_factors || [],
      mlResult.credit_score || 0
    ),
    
    // Additional Information
    additionalInfo: {
      reapplyTimeline: mlResult.credit_score < 500 ? "12 months" : mlResult.credit_score < 600 ? "6 months" : "3 months",
      contactInfo: {
        bankSupport: "1800-XXX-XXXX",
        governmentHelpline: "1800-180-1551 (Kisan Call Centre)",
        localOffice: "Visit your nearest bank branch or agricultural department"
      },
      appealProcess: "You can appeal this decision within 30 days by submitting updated documents showing improvement in the areas mentioned above."
    }
  };
  
  return explanation;
}

/**
 * Generate chatbot response for loan rejection query
 */
function generateChatbotResponse(rejectionExplanation) {
  const reasons = rejectionExplanation.rejectionReasons;
  const schemes = rejectionExplanation.eligibleSchemes;
  const steps = rejectionExplanation.improvementSteps;
  
  let response = `I understand your loan was not approved. Here's why:\n\n`;
  
  // Main reasons
  response += `📋 Main Reasons:\n`;
  reasons.slice(0, 3).forEach((reason, idx) => {
    response += `${idx + 1}. ${reason.issue}: ${reason.simple}\n`;
  });
  
  response += `\n✅ Good News - This Can Be Fixed!\n\n`;
  
  // Top 2 improvement steps
  response += `🎯 What You Can Do:\n`;
  steps.slice(0, 2).forEach((step, idx) => {
    response += `${idx + 1}. ${step.step}:\n`;
    step.actions.slice(0, 3).forEach(action => {
      response += `   • ${action}\n`;
    });
    response += `   Timeline: ${step.timeline}\n\n`;
  });
  
  // Government schemes
  response += `💰 Government Schemes That Can Help:\n`;
  schemes.slice(0, 3).forEach((scheme, idx) => {
    response += `${idx + 1}. ${scheme.name}: ${scheme.description}\n`;
  });
  
  response += `\n📞 Need Help? Call Kisan Call Centre: 1800-180-1551\n`;
  response += `\nYou can reapply after ${rejectionExplanation.additionalInfo.reapplyTimeline}.`;
  
  return response;
}

module.exports = {
  generateRejectionExplanation,
  generateChatbotResponse,
  generateSimpleExplanation,
  getRelevantSchemes,
  getPolicyReference,
  generateImprovementSteps,
  governmentSchemes,
  policyReferences
};
