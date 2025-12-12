/* eslint-disable */
const express = require('express');
const router = express.Router();

// Multilingual responses database
const responses = {
  en: {
    greeting: "Hello! I'm your agricultural credit assistant. How can I help you today?",
    loanInfo: "I can help you with loan applications, eligibility, interest rates, and repayment options.",
    eligibility: "To be eligible for a loan, you need: Valid AgriStack ID, active farming land, KYC verification, and a credit score above 400.",
    interestRates: "Current interest rates range from 7% to 12% annually, depending on loan amount and tenure.",
    documentation: "Required documents: Aadhar card, Land records, Bank statements (6 months), Soil health card, and Crop insurance papers.",
    repayment: "Flexible repayment options available: Monthly EMI, Harvest-linked payments, or Seasonal installments.",
    creditScore: "Your credit score is calculated based on: Land productivity, Repayment history, Crop diversification, and Market access.",
    contactSupport: "For additional help, contact our support team at support@agrocredex.com or call 1800-AGRO-HELP.",
    goodbye: "Thank you for using Agro Credex. Have a great day!",
    default: "I understand your query. Let me help you find the right information. Could you please be more specific?"
  },
  hi: {
    greeting: "नमस्ते! मैं आपका कृषि ऋण सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?",
    loanInfo: "मैं ऋण आवेदन, पात्रता, ब्याज दरों और पुनर्भुगतान विकल्पों में आपकी मदद कर सकता हूं।",
    eligibility: "ऋण के लिए पात्र होने के लिए आपको चाहिए: वैध एग्रीस्टैक आईडी, सक्रिय कृषि भूमि, केवाईसी सत्यापन, और 400 से ऊपर क्रेडिट स्कोर।",
    interestRates: "वर्तमान ब्याज दरें ऋण राशि और अवधि के आधार पर सालाना 7% से 12% तक हैं।",
    documentation: "आवश्यक दस्तावेज: आधार कार्ड, भूमि रिकॉर्ड, बैंक स्टेटमेंट (6 महीने), मिट्टी स्वास्थ्य कार्ड, और फसल बीमा पत्र।",
    repayment: "लचीले पुनर्भुगतान विकल्प उपलब्ध: मासिक ईएमआई, फसल-आधारित भुगतान, या मौसमी किस्तें।",
    creditScore: "आपका क्रेडिट स्कोर इन पर आधारित है: भूमि उत्पादकता, पुनर्भुगतान इतिहास, फसल विविधीकरण, और बाजार पहुंच।",
    contactSupport: "अतिरिक्त सहायता के लिए, हमारी सहायता टीम से support@agrocredex.com पर संपर्क करें या 1800-AGRO-HELP पर कॉल करें।",
    goodbye: "एग्रो क्रेडेक्स का उपयोग करने के लिए धन्यवाद। आपका दिन शुभ हो!",
    default: "मैं आपका प्रश्न समझता हूं। मुझे सही जानकारी खोजने में आपकी मदद करने दें। क्या आप कृपया अधिक विशिष्ट हो सकते हैं?"
  },
  pa: {
    greeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਖੇਤੀ ਕਰਜ਼ਾ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
    loanInfo: "ਮੈਂ ਕਰਜ਼ੇ ਦੀ ਅਰਜ਼ੀ, ਯੋਗਤਾ, ਵਿਆਜ ਦਰਾਂ ਅਤੇ ਮੁੜ ਭੁਗਤਾਨ ਵਿਕਲਪਾਂ ਵਿੱਚ ਤੁਹਾਡੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ।",
    eligibility: "ਕਰਜ਼ੇ ਲਈ ਯੋਗ ਹੋਣ ਲਈ ਤੁਹਾਨੂੰ ਚਾਹੀਦਾ ਹੈ: ਵੈਧ ਐਗਰੀਸਟੈਕ ਆਈਡੀ, ਸਰਗਰਮ ਖੇਤੀ ਜ਼ਮੀਨ, ਕੇਵਾਈਸੀ ਤਸਦੀਕ, ਅਤੇ 400 ਤੋਂ ਉੱਪਰ ਕ੍ਰੈਡਿਟ ਸਕੋਰ।",
    interestRates: "ਮੌਜੂਦਾ ਵਿਆਜ ਦਰਾਂ ਕਰਜ਼ੇ ਦੀ ਰਕਮ ਅਤੇ ਮਿਆਦ ਦੇ ਆਧਾਰ 'ਤੇ ਸਾਲਾਨਾ 7% ਤੋਂ 12% ਤੱਕ ਹਨ।",
    documentation: "ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼: ਆਧਾਰ ਕਾਰਡ, ਜ਼ਮੀਨ ਰਿਕਾਰਡ, ਬੈਂਕ ਸਟੇਟਮੈਂਟ (6 ਮਹੀਨੇ), ਮਿੱਟੀ ਸਿਹਤ ਕਾਰਡ, ਅਤੇ ਫਸਲ ਬੀਮਾ ਕਾਗਜ਼ਾਤ।",
    repayment: "ਲਚਕਦਾਰ ਮੁੜ ਭੁਗਤਾਨ ਵਿਕਲਪ ਉਪਲਬਧ: ਮਾਸਿਕ ਈਐਮਆਈ, ਫਸਲ-ਅਧਾਰਤ ਭੁਗਤਾਨ, ਜਾਂ ਮੌਸਮੀ ਕਿਸ਼ਤਾਂ।",
    creditScore: "ਤੁਹਾਡਾ ਕ੍ਰੈਡਿਟ ਸਕੋਰ ਇਸ 'ਤੇ ਅਧਾਰਤ ਹੈ: ਜ਼ਮੀਨ ਉਤਪਾਦਕਤਾ, ਮੁੜ ਭੁਗਤਾਨ ਇਤਿਹਾਸ, ਫਸਲ ਵਿਭਿੰਨਤਾ, ਅਤੇ ਬਾਜ਼ਾਰ ਪਹੁੰਚ।",
    contactSupport: "ਵਾਧੂ ਮਦਦ ਲਈ, ਸਾਡੀ ਸਹਾਇਤਾ ਟੀਮ ਨਾਲ support@agrocredex.com 'ਤੇ ਸੰਪਰਕ ਕਰੋ ਜਾਂ 1800-AGRO-HELP 'ਤੇ ਕਾਲ ਕਰੋ।",
    goodbye: "ਐਗਰੋ ਕ੍ਰੈਡੈਕਸ ਦੀ ਵਰਤੋਂ ਕਰਨ ਲਈ ਧੰਨਵਾਦ। ਤੁਹਾਡਾ ਦਿਨ ਸ਼ੁਭ ਹੋਵੇ!",
    default: "ਮੈਂ ਤੁਹਾਡੇ ਸਵਾਲ ਨੂੰ ਸਮਝਦਾ ਹਾਂ। ਮੈਨੂੰ ਸਹੀ ਜਾਣਕਾਰੀ ਲੱਭਣ ਵਿੱਚ ਤੁਹਾਡੀ ਮਦਦ ਕਰਨ ਦਿਓ। ਕੀ ਤੁਸੀਂ ਕਿਰਪਾ ਕਰਕੇ ਹੋਰ ਖਾਸ ਹੋ ਸਕਦੇ ਹੋ?"
  },
  ta: {
    greeting: "வணக்கம்! நான் உங்கள் விவசாய கடன் உதவியாளர். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
    loanInfo: "கடன் விண்ணப்பங்கள், தகுதி, வட்டி விகிதங்கள் மற்றும் திருப்பிச் செலுத்தும் விருப்பங்களில் நான் உங்களுக்கு உதவ முடியும்.",
    eligibility: "கடனுக்கு தகுதி பெற, உங்களுக்கு தேவை: செல்லுபடியாகும் அக்ரிஸ்டாக் ஐடி, செயலில் உள்ள விவசாய நிலம், கேஒய்சி சரிபார்ப்பு மற்றும் 400க்கு மேல் கடன் மதிப்பெண்.",
    interestRates: "தற்போதைய வட்டி விகிதங்கள் கடன் தொகை மற்றும் காலத்தைப் பொறுத்து ஆண்டுக்கு 7% முதல் 12% வரை உள்ளன.",
    documentation: "தேவையான ஆவணங்கள்: ஆதார் அட்டை, நில பதிவுகள், வங்கி அறிக்கைகள் (6 மாதங்கள்), மண் சுகாதார அட்டை மற்றும் பயிர் காப்பீட்டு ஆவணங்கள்.",
    repayment: "நெகிழ்வான திருப்பிச் செலுத்தும் விருப்பங்கள் கிடைக்கின்றன: மாதாந்திர ஈஎம்ஐ, அறுவடை-சார்ந்த செலுத்துதல்கள் அல்லது பருவகால தவணைகள்.",
    creditScore: "உங்கள் கடன் மதிப்பெண் இவற்றின் அடிப்படையில் கணக்கிடப்படுகிறது: நில உற்பத்தித்திறன், திருப்பிச் செலுத்தும் வரலாறு, பயிர் பன்முகத்தன்மை மற்றும் சந்தை அணுகல்.",
    contactSupport: "கூடுதல் உதவிக்கு, எங்கள் ஆதரவு குழுவை support@agrocredex.com இல் தொடர்பு கொள்ளவும் அல்லது 1800-AGRO-HELP ஐ அழைக்கவும்.",
    goodbye: "அக்ரோ கிரெடெக்ஸைப் பயன்படுத்தியதற்கு நன்றி. உங்கள் நாள் இனிதாக அமையட்டும்!",
    default: "உங்கள் கேள்வியை நான் புரிந்துகொள்கிறேன். சரியான தகவலைக் கண்டறிய உங்களுக்கு உதவுகிறேன். தயவுசெய்து இன்னும் குறிப்பிட்டுச் சொல்ல முடியுமா?"
  },
  mr: {
    greeting: "नमस्कार! मी तुमचा शेती कर्ज सहाय्यक आहे. आज मी तुम्हाला कशी मदत करू शकतो?",
    loanInfo: "मी कर्ज अर्ज, पात्रता, व्याज दर आणि परतफेड पर्यायांमध्ये तुमची मदत करू शकतो.",
    eligibility: "कर्जासाठी पात्र होण्यासाठी तुम्हाला आवश्यक आहे: वैध अॅग्रीस्टॅक आयडी, सक्रिय शेती जमीन, केवायसी सत्यापन आणि 400 पेक्षा जास्त क्रेडिट स्कोअर.",
    interestRates: "सध्याचे व्याज दर कर्जाची रक्कम आणि कालावधीवर अवलंबून वार्षिक 7% ते 12% पर्यंत आहेत.",
    documentation: "आवश्यक कागदपत्रे: आधार कार्ड, जमीन रेकॉर्ड, बँक स्टेटमेंट (6 महिने), माती आरोग्य कार्ड आणि पीक विमा कागदपत्रे.",
    repayment: "लवचिक परतफेड पर्याय उपलब्ध: मासिक ईएमआय, हंगाम-आधारित देयके किंवा हंगामी हप्ते.",
    creditScore: "तुमचा क्रेडिट स्कोअर यावर आधारित आहे: जमीन उत्पादकता, परतफेड इतिहास, पीक विविधता आणि बाजार प्रवेश.",
    contactSupport: "अतिरिक्त मदतीसाठी, आमच्या सपोर्ट टीमला support@agrocredex.com वर संपर्क करा किंवा 1800-AGRO-HELP वर कॉल करा.",
    goodbye: "अॅग्रो क्रेडेक्स वापरल्याबद्दल धन्यवाद. तुमचा दिवस चांगला जावो!",
    default: "मला तुमचा प्रश्न समजला. मला योग्य माहिती शोधण्यात तुम्हाला मदत करू द्या. कृपया तुम्ही अधिक विशिष्ट असू शकता का?"
  }
};

// Intent detection keywords
const intents = {
  greeting: ['hello', 'hi', 'hey', 'namaste', 'नमस्ते', 'sat sri akal', 'vanakkam', 'வணக்கம்'],
  loanInfo: ['loan', 'credit', 'apply', 'application', 'कर्ज', 'ਕਰਜ਼ਾ', 'கடன்'],
  eligibility: ['eligible', 'qualify', 'requirement', 'पात्रता', 'ਯੋਗਤਾ', 'தகுதி'],
  interestRates: ['interest', 'rate', 'percentage', 'व्याज', 'ਵਿਆਜ', 'வட்டி'],
  documentation: ['document', 'paper', 'proof', 'दस्तावेज', 'ਦਸਤਾਵੇਜ਼', 'ஆவணம்'],
  repayment: ['repay', 'payment', 'emi', 'installment', 'भुगतान', 'ਭੁਗਤਾਨ', 'செலுத்துதல்'],
  creditScore: ['credit score', 'rating', 'score', 'स्कोर', 'ਸਕੋਰ', 'மதிப்பெண்'],
  contactSupport: ['help', 'support', 'contact', 'call', 'मदद', 'ਮਦਦ', 'உதவி'],
  goodbye: ['bye', 'goodbye', 'exit', 'thanks', 'धन्यवाद', 'ਧੰਨਵਾਦ', 'நன்றி']
};

// Detect intent from user message
const detectIntent = (message) => {
  const lowerMessage = message.toLowerCase();
  
  for (const [intent, keywords] of Object.entries(intents)) {
    if (keywords.some(keyword => lowerMessage.includes(keyword))) {
      return intent;
    }
  }
  
  return 'default';
};

// POST /api/chatbot - Handle chatbot messages
router.post('/', async (req, res) => {
  try {
    const { message, language = 'en', context = {} } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Message is required' 
      });
    }

    // Detect user intent
    const intent = detectIntent(message);
    
    // Get response in requested language
    const languageResponses = responses[language] || responses.en;
    let botResponse = languageResponses[intent] || languageResponses.default;
    
    // Add context-aware responses
    if (context.userType === 'farmer' && intent === 'loanInfo') {
      botResponse += language === 'hi' 
        ? ' आप अपने डैशबोर्ड से सीधे ऋण के लिए आवेदन कर सकते हैं।'
        : language === 'pa'
        ? ' ਤੁਸੀਂ ਆਪਣੇ ਡੈਸ਼ਬੋਰਡ ਤੋਂ ਸਿੱਧੇ ਕਰਜ਼ੇ ਲਈ ਅਰਜ਼ੀ ਦੇ ਸਕਦੇ ਹੋ।'
        : language === 'ta'
        ? ' நீங்கள் உங்கள் டாஷ்போர்டில் இருந்து நேரடியாக கடனுக்கு விண்ணப்பிக்கலாம்.'
        : language === 'mr'
        ? ' तुम्ही तुमच्या डॅशबोर्डवरून थेट कर्जासाठी अर्ज करू शकता.'
        : ' You can apply for a loan directly from your dashboard.';
    }

    res.status(200).json({
      success: true,
      data: {
        userMessage: message,
        botResponse,
        intent,
        language,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

// GET /api/chatbot/languages - Get supported languages
router.get('/languages', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      languages: [
        { code: 'en', name: 'English', flag: '🇬🇧' },
        { code: 'hi', name: 'हिंदी (Hindi)', flag: '🇮🇳' },
        { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)', flag: '🇵🇰' },
        { code: 'ta', name: 'தமிழ் (Tamil)', flag: '🇮🇳' },
        { code: 'mr', name: 'मराठी (Marathi)', flag: '🇮🇳' }
      ]
    }
  });
});

module.exports = router;
