import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar, Modal, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLeaf, faCamera, faArrowRight, faCheck, faComments, faGlobe } from '@fortawesome/free-solid-svg-icons';
import { registerFarmer } from '../services/api';
import BackButton from './BackButton';

const FarmerSignup = ({ onSignupComplete, onLoginClick, onLanguageChange, currentLanguage = 'en' }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! How can I help you with your farm credit application today?' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    location: '',
    agristackId: '',
    primaryCrops: [],
    profilePhoto: null,
    profilePhotoPreview: null
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const translations = {
    en: {
      title: 'Farmer Registration',
      subtitle: 'Join Agro Credex for Better Credit Access',
      step1: 'Personal Information',
      step2: 'Farm Details',
      step3: 'Profile Photo',
      step4: 'Confirm & Register',
      firstName: 'First Name',
      lastName: 'Last Name',
      location: 'Location',
      agristackId: 'Agri Stack ID',
      primaryCrops: 'Primary Crops',
      selectCrops: 'Select your primary crops',
      wheat: 'Wheat',
      rice: 'Rice',
      maize: 'Maize',
      sugarcane: 'Sugarcane',
      cotton: 'Cotton',
      pulses: 'Pulses',
      vegetables: 'Vegetables',
      uploadPhoto: 'Upload Profile Photo',
      dragDrop: 'Drag and drop your photo here or click to select',
      next: 'Next',
      back: 'Back',
      register: 'Complete Registration',
      alreadyHaveAccount: 'Already have an account?',
      login: 'Login',
      reviewInfo: 'Review Your Information',
      photoRequired: 'Profile photo is required',
      allFieldsRequired: 'All fields are required',
      chatGreeting: 'Hello! How can I help you with your farm credit application today?',
      chatPlaceholder: 'Ask me anything about the registration process...',
      chatSend: 'Send',
      needHelp: 'Need Help?',
      translator: 'Translate Page',
      selectLanguage: 'Select Language',
      hindi: 'हिंदी (Hindi)',
      punjabi: 'ਪੰਜਾਬੀ (Punjabi)',
      tamil: 'தமிழ் (Tamil)',
      marathi: 'मराठी (Marathi)',
      gujarati: 'ગુજરાતી (Gujarati)',
      english: 'English',
      successMessage: 'Registration successful! Redirecting to dashboard...'
    },
    hi: {
      title: 'किसान पंजीकरण',
      subtitle: 'बेहतर क्रेडिट पहुंच के लिए Agro Credex में शामिल हों',
      step1: 'व्यक्तिगत जानकारी',
      step2: 'खेत की जानकारी',
      step3: 'प्रोफाइल फोटो',
      step4: 'पुष्टि करें और पंजीकृत करें',
      firstName: 'पहला नाम',
      lastName: 'अंतिम नाम',
      location: 'स्थान',
      agristackId: 'कृषि स्टैक आईडी',
      primaryCrops: 'प्राथमिक फसलें',
      selectCrops: 'अपनी प्राथमिक फसलें चुनें',
      wheat: 'गेहूं',
      rice: 'चावल',
      maize: 'मक्का',
      sugarcane: 'गन्ना',
      cotton: 'कपास',
      pulses: 'दालें',
      vegetables: 'सब्जियां',
      uploadPhoto: 'प्रोफाइल फोटो अपलोड करें',
      dragDrop: 'अपनी फोटो यहाँ खींचें और छोड़ें या चुनने के लिए क्लिक करें',
      next: 'अगला',
      back: 'पीछे',
      register: 'पंजीकरण पूर्ण करें',
      alreadyHaveAccount: 'पहले से खाता है?',
      login: 'लॉगिन',
      reviewInfo: 'अपनी जानकारी की समीक्षा करें',
      photoRequired: 'प्रोफाइल फोटो आवश्यक है',
      allFieldsRequired: 'सभी फील्ड आवश्यक हैं',
      chatGreeting: 'नमस्ते! मैं आपकी फसल ऋण आवेदन के साथ आपकी कैसे मदद कर सकता हूं?',
      chatPlaceholder: 'पंजीकरण प्रक्रिया के बारे में कुछ भी पूछें...',
      chatSend: 'भेजें',
      needHelp: 'मदद चाहिए?',
      translator: 'पृष्ठ का अनुवाद करें',
      selectLanguage: 'भाषा चुनें',
      hindi: 'हिंदी (Hindi)',
      punjabi: 'ਪੰਜਾਬੀ (Punjabi)',
      tamil: 'தமிழ் (Tamil)',
      marathi: 'मराठी (Marathi)',
      gujarati: 'ગુજરાતી (Gujarati)',
      english: 'English',
      successMessage: 'पंजीकरण सफल! डैशबोर्ड पर रीडायरेक्ट किया जा रहा है...'
    },
    pa: {
      title: 'ਕਿਸਾਨ ਰਜਿਸਟਰੇਸ਼ਨ',
      subtitle: 'ਬਿਹਤਰ ਕ੍ਰੈਡਿਟ ਐਕਸੈਸ ਲਈ Agro Credex ਵਿਚ ਸ਼ਾਮਲ ਹੋਵੋ',
      step1: 'ਨਿੱਜੀ ਜਾਣਕਾਰੀ',
      step2: 'ਖੇਤ ਦੀ ਜਾਣਕਾਰੀ',
      step3: 'ਪ੍ਰੋਫਾਈਲ ਫੋਟੋ',
      step4: 'ਪੁਸ਼ਟੀ ਅਤੇ ਰਜਿਸਟਰ ਕਰੋ',
      firstName: 'ਪਹਿਲਾ ਨਾਮ',
      lastName: 'ਅਖੀਰ ਨਾਮ',
      location: 'ਸਥਾਨ',
      agristackId: 'ਕ੍ਰਿਸ਼ੀ ਸਟੈਕ ਆਈਡੀ',
      primaryCrops: 'ਮੁੱਖ ਫਸਲਾਂ',
      selectCrops: 'ਆਪਣੀਆਂ ਮੁੱਖ ਫਸਲਾਂ ਚੁਣੋ',
      wheat: 'ਕਣਕ',
      rice: 'ਚਾਵਲ',
      maize: 'ਮੱਕੀ',
      sugarcane: 'ਗੰਨੇ',
      cotton: 'ਕਪਾਸ',
      pulses: 'ਦਾਲਾਂ',
      vegetables: 'ਸਬਜ਼ੀਆਂ',
      uploadPhoto: 'ਪ੍ਰੋਫਾਈਲ ਫੋਟੋ ਅਪਲੋਡ ਕਰੋ',
      dragDrop: 'ਆਪਣੀ ਫੋਟੋ ਇੱਥੇ ਖਿੱਚੋ ਅਤੇ ਛੱਡੋ ਜਾਂ ਚੁਣਨ ਲਈ ਕਲਿਕ ਕਰੋ',
      next: 'ਅਗਲਾ',
      back: 'ਪਿੱਛੇ',
      register: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਪੂਰੀ ਕਰੋ',
      alreadyHaveAccount: 'ਪਹਿਲਾਂ ਖਾਤਾ ਹੈ?',
      login: 'ਲੌਗਇਨ',
      reviewInfo: 'ਆਪਣੀ ਜਾਣਕਾਰੀ ਦੀ ਸਮੀਖਿਆ ਕਰੋ',
      photoRequired: 'ਪ੍ਰੋਫਾਈਲ ਫੋਟੋ ਜ਼ਰੂਰੀ ਹੈ',
      allFieldsRequired: 'ਸਾਰੇ ਖੇਤ ਜ਼ਰੂਰੀ ਹਨ',
      chatGreeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮਾਈ ਤੁਹਾਡੀ ਫਸਲ ਕ੍ਰੈਡਿਟ ਅਰਜ਼ੀ ਵਿੱਚ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
      chatPlaceholder: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਪ੍ਰਕ੍ਰਿਆ ਬਾਰੇ ਕੁਝ ਵੀ ਪੁੱਛੋ...',
      chatSend: 'ਭੇਜੋ',
      needHelp: 'ਮਦਦ ਚਾਹੀਦੀ ਹੈ?',
      translator: 'ਪੰਨਾ ਅਨੁਵਾਦ ਕਰੋ',
      selectLanguage: 'ਭਾਸ਼ਾ ਚੁਣੋ',
      hindi: 'हिंदी (Hindi)',
      punjabi: 'ਪੰਜਾਬੀ (Punjabi)',
      tamil: 'தமிழ் (Tamil)',
      marathi: 'मराठी (Marathi)',
      gujarati: 'ગુજરાતી (Gujarati)',
      english: 'English',
      successMessage: 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਸਫਲ! ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਰੀਡਾਇਰੈਕਟ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ...'
    },
    ta: {
      title: 'விவசாயி பதிவு',
      subtitle: 'சிறந்த கடன் அணுகலுக்கு Agro Credex-க்குச் சேரவும்',
      step1: 'ব்যক্তিগত தথ্য',
      step2: 'விவசாய விவரங்கள்',
      step3: 'சுயசரிதை ஆல்ப்பம்',
      step4: 'உறுதிப்படுத்தி பதிவு செய்யவும்',
      firstName: 'முதல் பெயர்',
      lastName: 'கடைசி பெயர்',
      location: 'இருப்பிடம்',
      agristackId: 'விவசாய அடுக்கு ID',
      primaryCrops: 'முதன்மை ஆய்வுக்கூடங்கள்',
      selectCrops: 'உங்கள் முதன்மை பயிர்களைத் தேர்ந்தெடுக்கவும்',
      wheat: 'கோதுமை',
      rice: 'அரிசி',
      maize: 'மக்காச்சோளம்',
      sugarcane: 'கரும்பு',
      cotton: 'பருத்தி',
      pulses: 'பருப்பு',
      vegetables: 'காய்கறிகள்',
      uploadPhoto: 'சுயசரிதை ஆல்பம் பதிக்கவும்',
      dragDrop: 'உங்கள் புகையைக் கீழே இழுக்கவும் அல்லது தேர்வு செய்ய கிளிக் செய்யவும்',
      next: 'அடுத்த',
      back: 'பின்னுக்கு',
      register: 'பதிவு முடிக்கவும்',
      alreadyHaveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
      login: 'உள்நுழைக',
      reviewInfo: 'உங்கள் தகவலை மீண்டும் ஆராயவும்',
      photoRequired: 'சுயசரிதை ஆல்பம் தேவை',
      allFieldsRequired: 'அனைத்து புலங்களும் தேவை',
      chatGreeting: 'வணக்கம்! நான் உங்கள் பயிர் கடன் விண்ணப்பத்தில் உங்களுக்கு எவ்வாறு உதவ முடியும்?',
      chatPlaceholder: 'பதிவு செயல்முறை பற்றி எதையும் கேளுங்கள்...',
      chatSend: 'அனுப்பவும்',
      needHelp: 'உதவி வேண்டுமா?',
      translator: 'பக்கத்தை மொழிபெயர்க்கவும்',
      selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
      hindi: 'हिंदी (Hindi)',
      punjabi: 'ਪੰਜਾਬੀ (Punjabi)',
      tamil: 'தமிழ் (Tamil)',
      marathi: 'मराठी (Marathi)',
      gujarati: 'ગુજરાતી (Gujarati)',
      english: 'English',
      successMessage: 'பதிவு வெற்றிகரமாக! டேஷ்போர்டுக்கு மறுவிடைமொழி செய்யப்படுகிறது...'
    },
    mr: {
      title: 'शेतकरी नोंदणी',
      subtitle: 'उत्तम क्रेडिट प्रवेशासाठी Agro Credex मध्ये सामील व्हा',
      step1: 'व्यक्तिगत माहिती',
      step2: 'शेत तपशील',
      step3: 'प्रोफाइल फोटो',
      step4: 'पुष्टी करा आणि नोंदणी करा',
      firstName: 'पहिले नाव',
      lastName: 'शेवटचे नाव',
      location: 'स्थान',
      agristackId: 'कृषी स्टॅक आयडी',
      primaryCrops: 'प्राथमिक पिके',
      selectCrops: 'आपल्या प्राथमिक पिकांची निवड करा',
      wheat: 'गहू',
      rice: 'तांदूळ',
      maize: 'मक्का',
      sugarcane: 'ऊस',
      cotton: 'कापूस',
      pulses: 'डाळ',
      vegetables: 'भाजीपाला',
      uploadPhoto: 'प्रोफाइल फोटो अपलोड करा',
      dragDrop: 'आपला फोटो येथे ड्रॅग करा किंवा निवडण्यासाठी क्लिक करा',
      next: 'पुढील',
      back: 'मागे',
      register: 'नोंदणी पूर्ण करा',
      alreadyHaveAccount: 'आधीपासून खाते आहे?',
      login: 'लॉगिन',
      reviewInfo: 'आपली माहिती पुनरावलोकन करा',
      photoRequired: 'प्रोफाइल फोटो आवश्यक आहे',
      allFieldsRequired: 'सर्व फील्ड आवश्यक आहेत',
      chatGreeting: 'नमस्कार! मी आपल्या पीक क्रेडिट अर्जात आपल्याला कसे मदत करू शकतो?',
      chatPlaceholder: 'नोंदणी प्रक्रियेबद्दल कुछ भी विचारा...',
      chatSend: 'पाठवा',
      needHelp: 'मदद हवी?',
      translator: 'पृष्ठ अनुवादित करा',
      selectLanguage: 'भाषा निवडा',
      hindi: 'हिंदी (Hindi)',
      punjabi: 'ਪੰਜਾਬੀ (Punjabi)',
      tamil: 'தமிழ் (Tamil)',
      marathi: 'मराठी (Marathi)',
      gujarati: 'ગુજરાતી (Gujarati)',
      english: 'English',
      successMessage: 'नोंदणी यशस्वी! डॅशबोर्डमध्ये रीडायरेक्ट केले जात आहे...'
    }
  };

  const t = translations[currentLanguage] || translations.en;

  // Keep crop labels static to avoid translation lookups breaking navigation
  const cropOptions = [
    { value: 'wheat', label: 'Wheat' },
    { value: 'rice', label: 'Rice' },
    { value: 'maize', label: 'Maize' },
    { value: 'sugarcane', label: 'Sugarcane' },
    { value: 'cotton', label: 'Cotton' },
    { value: 'pulses', label: 'Pulses' },
    { value: 'vegetables', label: 'Vegetables' }
  ];

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({
          ...formData,
          profilePhoto: file,
          profilePhotoPreview: event.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = true;
      if (!formData.lastName.trim()) newErrors.lastName = true;
      if (!formData.email.trim()) newErrors.email = true;
      if (!formData.phone.trim()) newErrors.phone = true;
      if (!formData.password || formData.password.length < 6) newErrors.password = true;
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = true;
    } else if (step === 2) {
      if (!formData.location.trim()) newErrors.location = true;
      if (!formData.agristackId.trim()) newErrors.agristackId = true;
      if (formData.primaryCrops.length === 0) newErrors.primaryCrops = true;
    } else if (step === 3) {
      if (!formData.profilePhoto) newErrors.profilePhoto = true;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleCropChange = (cropValue) => {
    if (formData.primaryCrops.includes(cropValue)) {
      setFormData({
        ...formData,
        primaryCrops: formData.primaryCrops.filter(c => c !== cropValue)
      });
    } else {
      setFormData({
        ...formData,
        primaryCrops: [...formData.primaryCrops, cropValue]
      });
    }
  };

  const handleChatSubmit = () => {
    if (chatInput.trim()) {
      const newMessage = { id: chatMessages.length + 1, sender: 'user', text: chatInput };
      setChatMessages([...chatMessages, newMessage]);
      setChatInput('');

      // Simulate bot response
      setTimeout(() => {
        const botResponses = [
          'That\'s a great question! Let me help you with that.',
          'Yes, we accept all government-issued IDs including Aadhar.',
          'The registration usually takes about 5-10 minutes.',
          'You can upload JPG, PNG, or PDF documents.',
          'Your information is completely secure and encrypted.'
        ];
        const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
        setChatMessages(prev => [...prev, { id: prev.length + 1, sender: 'bot', text: randomResponse }]);
      }, 1000);
    }
  };

  const handleRegisterComplete = async () => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Validate password match
      if (formData.password !== formData.confirmPassword) {
        setErrorMessage('Passwords do not match');
        setLoading(false);
        return;
      }

      // Prepare data for backend
      const registrationData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        location: formData.location,
        agristackId: formData.agristackId,
        primaryCrops: formData.primaryCrops
      };

      console.log('Sending registration data:', registrationData);

      // Call backend API
      const response = await registerFarmer(registrationData);
      
      console.log('Registration response:', response);
      
      if (response.success) {
        setSuccessMessage(response.message || 'Registration successful! Redirecting to login...');
        setTimeout(() => {
          onSignupComplete(response.data);
        }, 2000);
      } else {
        setErrorMessage(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrorMessage(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="farmer-signup bg-light min-vh-100 py-5">
      {/* Header with Language Translator */}
      <div className="bg-success text-white py-3 mb-5">
        <Container>
          <Row className="align-items-center">
            <Col md={2}>
              <BackButton onClick={onLoginClick} label="Back" variant="outline-light" size="sm" />
            </Col>
            <Col md={6}>
              <h2><FontAwesomeIcon icon={faLeaf} className="me-2" />{t.title}</h2>
              <p className="mb-0">{t.subtitle}</p>
            </Col>
            <Col md={4} className="text-end">
              <Button 
                variant="outline-light" 
                size="sm" 
                className="me-2" 
                onClick={() => setShowChatbot(true)}
                title="Chat with AI Assistant"
              >
                <FontAwesomeIcon icon={faComments} /> {t.needHelp}
              </Button>
              <Button 
                variant="outline-light" 
                size="sm"
                onClick={() => setShowLanguageSelector(true)}
                title="Select Language"
              >
                <FontAwesomeIcon icon={faGlobe} /> {currentLanguage.toUpperCase()}
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        <Row className="justify-content-center">
          <Col lg={8}>
            {/* Success/Error Messages */}
            {successMessage && (
              <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
                {successMessage}
              </Alert>
            )}
            {errorMessage && (
              <Alert variant="danger" dismissible onClose={() => setErrorMessage('')}>
                {errorMessage}
              </Alert>
            )}

            {/* Progress Steps */}
            <Card className="mb-4 shadow-sm border-0">
              <Card.Body>
                <div className="d-flex justify-content-between mb-3">
                  <div className={`text-center flex-grow-1 ${currentStep >= 1 ? 'text-success' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 1 ? 'bg-success text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 1 ? <FontAwesomeIcon icon={faCheck} /> : '1'}
                    </div>
                    <p className="mt-2 small">{t.step1}</p>
                  </div>
                  <div className={`text-center flex-grow-1 ${currentStep >= 2 ? 'text-success' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 2 ? 'bg-success text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 2 ? <FontAwesomeIcon icon={faCheck} /> : '2'}
                    </div>
                    <p className="mt-2 small">{t.step2}</p>
                  </div>
                  <div className={`text-center flex-grow-1 ${currentStep >= 3 ? 'text-success' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 3 ? 'bg-success text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 3 ? <FontAwesomeIcon icon={faCheck} /> : '3'}
                    </div>
                    <p className="mt-2 small">{t.step3}</p>
                  </div>
                  <div className={`text-center flex-grow-1 ${currentStep >= 4 ? 'text-success' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 4 ? 'bg-success text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 4 ? <FontAwesomeIcon icon={faCheck} /> : '4'}
                    </div>
                    <p className="mt-2 small">{t.step4}</p>
                  </div>
                </div>
                <ProgressBar now={(currentStep / 4) * 100} className="bg-success" style={{ height: '4px' }} />
              </Card.Body>
            </Card>

            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-success text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faUser} className="me-2" />{t.step1}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.firstName}</Form.Label>
                        <Form.Control 
                          type="text"
                          placeholder={t.firstName}
                          value={formData.firstName}
                          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                          isInvalid={errors.firstName}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.lastName}</Form.Label>
                        <Form.Control 
                          type="text"
                          placeholder={t.lastName}
                          value={formData.lastName}
                          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                          isInvalid={errors.lastName}
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control 
                      type="email"
                      placeholder="farmer@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      isInvalid={errors.email}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control 
                      type="tel"
                      placeholder="+91 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      isInvalid={errors.phone}
                    />
                  </Form.Group>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Password</Form.Label>
                        <Form.Control 
                          type="password"
                          placeholder="Enter password (min 6 chars)"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          isInvalid={errors.password}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Confirm Password</Form.Label>
                        <Form.Control 
                          type="password"
                          placeholder="Confirm password"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                          isInvalid={errors.confirmPassword}
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  {Object.keys(errors).length > 0 && (
                    <Alert variant="danger" className="mb-3">{t.allFieldsRequired}</Alert>
                  )}
                </Card.Body>
              </Card>
            )}

            {/* Step 2: Farm Details */}
            {currentStep === 2 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-success text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faLeaf} className="me-2" />{t.step2}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.location}</Form.Label>
                    <Form.Control 
                      type="text"
                      placeholder={t.location}
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      isInvalid={errors.location}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.agristackId}</Form.Label>
                    <Form.Control 
                      type="text"
                      placeholder="AGRI-XXX-XXXXX"
                      value={formData.agristackId}
                      onChange={(e) => setFormData({ ...formData, agristackId: e.target.value })}
                      isInvalid={errors.agristackId}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.primaryCrops}</Form.Label>
                    <div className="border rounded p-3" style={{ backgroundColor: '#f8f9fa' }}>
                      {cropOptions.map(crop => (
                        <Form.Check 
                          key={crop.value}
                          type="checkbox"
                          label={crop.label}
                          value={crop.value}
                          checked={formData.primaryCrops.includes(crop.value)}
                          onChange={() => handleCropChange(crop.value)}
                          className="mb-2"
                        />
                      ))}
                    </div>
                    {errors.primaryCrops && (
                      <Form.Text className="text-danger">{t.selectCrops}</Form.Text>
                    )}
                  </Form.Group>
                  {Object.keys(errors).length > 0 && (
                    <Alert variant="danger" className="mb-3">{t.allFieldsRequired}</Alert>
                  )}
                </Card.Body>
              </Card>
            )}

            {/* Step 3: Profile Photo */}
            {currentStep === 3 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-success text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faCamera} className="me-2" />{t.step3}</Card.Title>
                </Card.Header>
                <Card.Body>
                  {!formData.profilePhotoPreview ? (
                    <div 
                      className="border-2 border-dashed rounded p-5 text-center cursor-pointer"
                      style={{ borderColor: '#dee2e6', backgroundColor: '#f8f9fa' }}
                      onClick={() => document.getElementById('photoInput').click()}
                    >
                      <FontAwesomeIcon icon={faCamera} size="3x" className="mb-3 text-success" />
                      <p className="mb-2"><strong>{t.uploadPhoto}</strong></p>
                      <p className="text-muted">{t.dragDrop}</p>
                      <Form.Control 
                        id="photoInput"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="d-none"
                      />
                    </div>
                  ) : (
                    <div className="text-center">
                      <img src={formData.profilePhotoPreview} alt="Preview" style={{ maxWidth: '200px', borderRadius: '8px' }} className="mb-3" />
                      <p className="text-success"><FontAwesomeIcon icon={faCheck} /> {t.photoRequired}</p>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => setFormData({ ...formData, profilePhoto: null, profilePhotoPreview: null })}
                      >
                        Change Photo
                      </Button>
                    </div>
                  )}
                  {errors.profilePhoto && (
                    <Alert variant="danger" className="mt-3">{t.photoRequired}</Alert>
                  )}
                </Card.Body>
              </Card>
            )}

            {/* Step 4: Review & Confirm */}
            {currentStep === 4 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-success text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faCheck} className="me-2" />{t.reviewInfo}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.firstName}</p>
                      <p className="fs-6"><strong>{formData.firstName}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.lastName}</p>
                      <p className="fs-6"><strong>{formData.lastName}</strong></p>
                    </Col>
                  </Row>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.location}</p>
                      <p className="fs-6"><strong>{formData.location}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.agristackId}</p>
                      <p className="fs-6"><strong>{formData.agristackId}</strong></p>
                    </Col>
                  </Row>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.primaryCrops}</p>
                      <p className="fs-6"><strong>{formData.primaryCrops.join(', ')}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.step3}</p>
                      <img src={formData.profilePhotoPreview} alt="Profile" style={{ maxWidth: '100px', borderRadius: '4px' }} />
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="d-flex gap-2 mb-4">
              {currentStep > 1 && (
                <Button 
                  variant="outline-secondary" 
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="flex-grow-1"
                >
                  <FontAwesomeIcon icon={faArrowRight} className="me-2 fa-rotate-180" /> {t.back}
                </Button>
              )}
              {currentStep < 4 && (
                <Button 
                  variant="success" 
                  onClick={handleNextStep}
                  className="flex-grow-1"
                >
                  {t.next} <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
                </Button>
              )}
              {currentStep === 4 && (
                <Button 
                  variant="success" 
                  onClick={handleRegisterComplete}
                  className="flex-grow-1"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Registering...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faCheck} className="me-2" /> {t.register}
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Login Option */}
            <div className="text-center p-3 bg-white rounded border">
              <p className="mb-2">{t.alreadyHaveAccount}</p>
              <Button 
                variant="outline-primary" 
                onClick={onLoginClick}
              >
                {t.login}
              </Button>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Chatbot Modal */}
      <Modal show={showChatbot} onHide={() => setShowChatbot(false)} size="lg">
        <Modal.Header closeButton className="bg-info text-white">
          <Modal.Title>
            <FontAwesomeIcon icon={faComments} className="me-2" /> {t.needHelp}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`mb-3 text-${msg.sender === 'bot' ? 'start' : 'end'}`}>
              <div className={`badge bg-${msg.sender === 'bot' ? 'info' : 'success'} p-2`}>
                {msg.text}
              </div>
            </div>
          ))}
        </Modal.Body>
        <Modal.Footer>
          <Form.Control
            placeholder={t.chatPlaceholder}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && chatInput.trim()) {
                handleChatSubmit();
              }
            }}
          />
          <Button
            variant="info"
            onClick={handleChatSubmit}
          >
            {t.chatSend}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Language Selector Modal */}
      <Modal show={showLanguageSelector} onHide={() => setShowLanguageSelector(false)} size="sm" centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>
            <FontAwesomeIcon icon={faGlobe} className="me-2" /> {t.selectLanguage}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <Button
            variant={currentLanguage === 'en' ? 'success' : 'outline-success'}
            className="m-2"
            onClick={() => {
              onLanguageChange('en');
              setShowLanguageSelector(false);
            }}
          >
            🇬🇧 {t.english}
          </Button>
          <Button
            variant={currentLanguage === 'hi' ? 'success' : 'outline-success'}
            className="m-2"
            onClick={() => {
              onLanguageChange('hi');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 {t.hindi}
          </Button>
          <Button
            variant={currentLanguage === 'pa' ? 'success' : 'outline-success'}
            className="m-2"
            onClick={() => {
              onLanguageChange('pa');
              setShowLanguageSelector(false);
            }}
          >
            🇵🇰 {t.punjabi}
          </Button>
          <Button
            variant={currentLanguage === 'ta' ? 'success' : 'outline-success'}
            className="m-2"
            onClick={() => {
              onLanguageChange('ta');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 {t.tamil}
          </Button>
          <Button
            variant={currentLanguage === 'mr' ? 'success' : 'outline-success'}
            className="m-2"
            onClick={() => {
              onLanguageChange('mr');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 {t.marathi}
          </Button>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default FarmerSignup;
