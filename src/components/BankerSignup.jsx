import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar, Modal, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faBank, faCamera, faArrowRight, faCheck, faComments, faGlobe } from '@fortawesome/free-solid-svg-icons';
import { registerBanker } from '../services/api';import BackButton from './BackButton';
const BankerSignup = ({ onSignupComplete, onLoginClick, onLanguageChange, currentLanguage = 'en' }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! How can I help you with your banker registration today?' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const [formData, setFormData] = useState({
    bankName: '',
    branchName: '',
    bankCode: '',
    bankerFirstName: '',
    bankerLastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    licenseNumber: '',
    location: '',
    profilePhoto: null,
    profilePhotoPreview: null
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const translations = {
    en: {
      title: 'Banker Registration',
      subtitle: 'Join Agro Credex to Serve Farmers Better',
      step1: 'Bank Information',
      step2: 'Personal Details',
      step3: 'Credentials',
      step4: 'Confirm & Register',
      bankName: 'Bank Name',
      branchName: 'Branch Name',
      bankerFirstName: 'First Name',
      bankerLastName: 'Last Name',
      email: 'Email Address',
      phoneNumber: 'Phone Number',
      licenseNumber: 'License/Registration Number',
      location: 'Location',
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
      invalidEmail: 'Please enter a valid email',
      invalidPhone: 'Please enter a valid phone number',
      chatGreeting: 'Hello! How can I help you with your banker registration today?',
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
      title: 'बैंकर पंजीकरण',
      subtitle: 'किसानों की बेहतर सेवा के लिए Agro Credex में शामिल हों',
      step1: 'बैंक की जानकारी',
      step2: 'व्यक्तिगत विवरण',
      step3: 'साक्षयता',
      step4: 'पुष्टि करें और पंजीकृत करें',
      bankName: 'बैंक का नाम',
      branchName: 'शाखा का नाम',
      bankerFirstName: 'पहला नाम',
      bankerLastName: 'अंतिम नाम',
      email: 'ईमेल पता',
      phoneNumber: 'फोन नंबर',
      licenseNumber: 'लाइसेंस/पंजीकरण संख्या',
      location: 'स्थान',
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
      invalidEmail: 'कृपया एक मान्य ईमेल दर्ज करें',
      invalidPhone: 'कृपया एक मान्य फोन नंबर दर्ज करें',
      chatGreeting: 'नमस्ते! मैं आपकी बैंकर पंजीकरण के साथ आपकी कैसे मदद कर सकता हूं?',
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
      title: 'ਬੈਂਕਰ ਰਜਿਸਟਰੇਸ਼ਨ',
      subtitle: 'ਕਿਸਾਨਾਂ ਦੀ ਬਿਹਤਰ ਸੇਵਾ ਕਰਨ ਲਈ Agro Credex ਵਿਚ ਸ਼ਾਮਲ ਹੋਵੋ',
      step1: 'ਬੈਂਕ ਦੀ ਜਾਣਕਾਰੀ',
      step2: 'ਨਿੱਜੀ ਵਿਵਰਣ',
      step3: 'ਸਾਖ-ਪੱਤਰ',
      step4: 'ਪੁਸ਼ਟੀ ਅਤੇ ਰਜਿਸਟਰ ਕਰੋ',
      bankName: 'ਬੈਂਕ ਦਾ ਨਾਮ',
      branchName: 'ਸ਼ਾਖਾ ਦਾ ਨਾਮ',
      bankerFirstName: 'ਪਹਿਲਾ ਨਾਮ',
      bankerLastName: 'ਅਖੀਰ ਨਾਮ',
      email: 'ਈਮੇਲ ਪਤਾ',
      phoneNumber: 'ਫੋਨ ਨੰਬਰ',
      licenseNumber: 'ਲਾਇਸੈਂਸ/ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ',
      location: 'ਸਥਾਨ',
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
      invalidEmail: 'ਕਿਰਪਾ ਇੱਕ ਵੈਧ ਈਮੇਲ ਦਾਖਲ ਕਰੋ',
      invalidPhone: 'ਕਿਰਪਾ ਇੱਕ ਵੈਧ ਫੋਨ ਨੰਬਰ ਦਾਖਲ ਕਰੋ',
      chatGreeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮਾਈ ਤੁਹਾਡੀ ਬੈਂਕਰ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਵਿੱਚ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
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
      title: 'பேங்கர் பதிவு',
      subtitle: 'விவசாயிகளுக்கு சிறந்த சேவை செய்ய Agro Credex-க்குச் சேரவும்',
      step1: 'வங்கி தகவல்',
      step2: 'ব্যক্তिগत விवरण',
      step3: 'நம्பகத்தன்மை',
      step4: 'உறுதிப்படுத்தி பதிவு செய்யவும்',
      bankName: 'வங்கியின் பெயர்',
      branchName: 'கிளை பெயர்',
      bankerFirstName: 'முதல் பெயர்',
      bankerLastName: 'கடைசி பெயர்',
      email: 'ईমेल చిరునామా',
      phoneNumber: 'தொலைபேசி எண்',
      licenseNumber: 'உரிமம்/பதிவு எண்',
      location: 'இருப்பிடம்',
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
      invalidEmail: 'தயவுசெய்து ஒரு செல்லுபடியான ईමेल உள்ளிடவும்',
      invalidPhone: 'தயவுசெய்து ஒரு செல்லுபடியான தொலைபேசி எண் உள்ளிடவும்',
      chatGreeting: 'வணக்கம்! நான் உங்கள் பேங்கர் பதிவில் உங்களுக்கு எவ்வாறு உதவ முடியும்?',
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
      title: 'बँकर नोंदणी',
      subtitle: 'शेतकऱ्यांना चांगली सेवा देण्यासाठी Agro Credex मध्ये सामील व्हा',
      step1: 'बँक माहिती',
      step2: 'व्यक्तिगत तपशील',
      step3: 'साक्षय-पत्र',
      step4: 'पुष्टी करा आणि नोंदणी करा',
      bankName: 'बँकेचे नाव',
      branchName: 'शाखेचे नाव',
      bankerFirstName: 'पहिले नाव',
      bankerLastName: 'शेवटचे नाव',
      email: 'ईमेल पत्ता',
      phoneNumber: 'फोन नंबर',
      licenseNumber: 'परवाना/नोंदणी क्रमांक',
      location: 'स्थान',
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
      invalidEmail: 'कृपया वैध ईमेल प्रविष्ट करा',
      invalidPhone: 'कृपया वैध फोन नंबर प्रविष्ट करा',
      chatGreeting: 'नमस्कार! मी आपल्या बँकर नोंदणीत आपल्याला कसे मदत करू शकतो?',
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

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = (phone) => /^\d{10}$/.test(phone.replace(/\D/g, ''));

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.bankName.trim()) newErrors.bankName = true;
      if (!formData.branchName.trim()) newErrors.branchName = true;
      if (!formData.bankCode.trim()) newErrors.bankCode = true;
    } else if (step === 2) {
      if (!formData.bankerFirstName.trim()) newErrors.bankerFirstName = true;
      if (!formData.bankerLastName.trim()) newErrors.bankerLastName = true;
      if (!formData.email.trim()) newErrors.email = true;
      else if (!isValidEmail(formData.email)) newErrors.emailInvalid = true;
      if (!formData.phoneNumber.trim()) newErrors.phoneNumber = true;
      else if (!isValidPhone(formData.phoneNumber)) newErrors.phoneInvalid = true;
      if (!formData.password || formData.password.length < 6) newErrors.password = true;
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = true;
    } else if (step === 3) {
      if (!formData.licenseNumber.trim()) newErrors.licenseNumber = true;
      if (!formData.location.trim()) newErrors.location = true;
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

  const handleChatSubmit = () => {
    if (chatInput.trim()) {
      const newMessage = { id: chatMessages.length + 1, sender: 'user', text: chatInput };
      setChatMessages([...chatMessages, newMessage]);
      setChatInput('');

      setTimeout(() => {
        const botResponses = [
          'That\'s a great question! Let me help you with that.',
          'Yes, we accept all government-issued licenses and registrations.',
          'The registration usually takes about 10-15 minutes.',
          'Your bank details are completely secure and encrypted.',
          'You can start onboarding farmers immediately after approval.'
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
        bankName: formData.bankName,
        branchName: formData.branchName,
        bankCode: formData.bankCode,
        location: formData.location,
        firstName: formData.bankerFirstName,
        lastName: formData.bankerLastName,
        email: formData.email,
        phone: formData.phoneNumber,
        licenseNumber: formData.licenseNumber,
        password: formData.password
      };

      // Call backend API
      const response = await registerBanker(registrationData);
      
      if (response.success) {
        setSuccessMessage(response.message || 'Registration successful! Redirecting to login...');
        setTimeout(() => {
          onSignupComplete(response.data);
        }, 2000);
      } else {
        setErrorMessage(response.message || 'Registration failed');
      }
    } catch (error) {
      setErrorMessage(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="banker-signup bg-light min-vh-100 py-5">
      {/* Header with Language Translator */}
      <div className="bg-primary text-white py-3 mb-5">
        <Container>
          <Row className="align-items-center">
            <Col md={2}>
              <BackButton onClick={onLoginClick} label="Back" variant="outline-light" size="sm" />
            </Col>
            <Col md={6}>
              <h2><FontAwesomeIcon icon={faBank} className="me-2" />{t.title}</h2>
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
                  <div className={`text-center flex-grow-1 ${currentStep >= 1 ? 'text-primary' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 1 ? 'bg-primary text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 1 ? <FontAwesomeIcon icon={faCheck} /> : '1'}
                    </div>
                    <p className="mt-2 small">{t.step1}</p>
                  </div>
                  <div className={`text-center flex-grow-1 ${currentStep >= 2 ? 'text-primary' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 2 ? 'bg-primary text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 2 ? <FontAwesomeIcon icon={faCheck} /> : '2'}
                    </div>
                    <p className="mt-2 small">{t.step2}</p>
                  </div>
                  <div className={`text-center flex-grow-1 ${currentStep >= 3 ? 'text-primary' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 3 ? 'bg-primary text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 3 ? <FontAwesomeIcon icon={faCheck} /> : '3'}
                    </div>
                    <p className="mt-2 small">{t.step3}</p>
                  </div>
                  <div className={`text-center flex-grow-1 ${currentStep >= 4 ? 'text-primary' : 'text-muted'}`}>
                    <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${currentStep >= 4 ? 'bg-primary text-white' : 'bg-light'}`} style={{ width: '40px', height: '40px' }}>
                      {currentStep > 4 ? <FontAwesomeIcon icon={faCheck} /> : '4'}
                    </div>
                    <p className="mt-2 small">{t.step4}</p>
                  </div>
                </div>
                <ProgressBar now={(currentStep / 4) * 100} style={{ height: '4px' }} />
              </Card.Body>
            </Card>

            {/* Step 1: Bank Information */}
            {currentStep === 1 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-primary text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faBank} className="me-2" />{t.step1}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.bankName}</Form.Label>
                    <Form.Control 
                      type="text"
                      placeholder={t.bankName}
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      isInvalid={errors.bankName}
                    />
                  </Form.Group>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>{t.branchName}</Form.Label>
                        <Form.Control 
                          type="text"
                          placeholder={t.branchName}
                          value={formData.branchName}
                          onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                          isInvalid={errors.branchName}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Bank Code</Form.Label>
                        <Form.Control 
                          type="text"
                          placeholder="BANK-XXX-XXXXX"
                          value={formData.bankCode}
                          onChange={(e) => setFormData({ ...formData, bankCode: e.target.value })}
                          isInvalid={errors.bankCode}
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

            {/* Step 2: Personal Details */}
            {currentStep === 2 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-primary text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faUser} className="me-2" />{t.step2}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.bankerFirstName}</Form.Label>
                    <Form.Control 
                      type="text"
                      placeholder={t.bankerFirstName}
                      value={formData.bankerFirstName}
                      onChange={(e) => setFormData({ ...formData, bankerFirstName: e.target.value })}
                      isInvalid={errors.bankerFirstName}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.bankerLastName}</Form.Label>
                    <Form.Control 
                      type="text"
                      placeholder={t.bankerLastName}
                      value={formData.bankerLastName}
                      onChange={(e) => setFormData({ ...formData, bankerLastName: e.target.value })}
                      isInvalid={errors.bankerLastName}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.email}</Form.Label>
                    <Form.Control 
                      type="email"
                      placeholder={t.email}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      isInvalid={errors.email || errors.emailInvalid}
                    />
                    {errors.emailInvalid && <Form.Text className="text-danger">{t.invalidEmail}</Form.Text>}
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.phoneNumber}</Form.Label>
                    <Form.Control 
                      type="tel"
                      placeholder={t.phoneNumber}
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      isInvalid={errors.phoneNumber || errors.phoneInvalid}
                    />
                    {errors.phoneInvalid && <Form.Text className="text-danger">{t.invalidPhone}</Form.Text>}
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

            {/* Step 3: Credentials */}
            {currentStep === 3 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-primary text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faCheck} className="me-2" />{t.step3}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>{t.licenseNumber}</Form.Label>
                    <Form.Control 
                      type="text"
                      placeholder={t.licenseNumber}
                      value={formData.licenseNumber}
                      onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                      isInvalid={errors.licenseNumber}
                    />
                  </Form.Group>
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
                    <Form.Label>{t.uploadPhoto}</Form.Label>
                    {!formData.profilePhotoPreview ? (
                      <div 
                        className="border-2 border-dashed rounded p-5 text-center cursor-pointer"
                        style={{ borderColor: '#dee2e6', backgroundColor: '#f8f9fa' }}
                        onClick={() => document.getElementById('photoInput').click()}
                      >
                        <FontAwesomeIcon icon={faCamera} size="3x" className="mb-3 text-primary" />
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
                        <p className="text-primary"><FontAwesomeIcon icon={faCheck} /> {t.photoRequired}</p>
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
                  </Form.Group>
                </Card.Body>
              </Card>
            )}

            {/* Step 4: Review & Confirm */}
            {currentStep === 4 && (
              <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-primary text-white">
                  <Card.Title className="mb-0"><FontAwesomeIcon icon={faCheck} className="me-2" />{t.reviewInfo}</Card.Title>
                </Card.Header>
                <Card.Body>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.bankName}</p>
                      <p className="fs-6"><strong>{formData.bankName}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.branchName}</p>
                      <p className="fs-6"><strong>{formData.branchName}</strong></p>
                    </Col>
                  </Row>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.bankerFirstName}</p>
                      <p className="fs-6"><strong>{formData.bankerFirstName}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.bankerLastName}</p>
                      <p className="fs-6"><strong>{formData.bankerLastName}</strong></p>
                    </Col>
                  </Row>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.email}</p>
                      <p className="fs-6"><strong>{formData.email}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.phoneNumber}</p>
                      <p className="fs-6"><strong>{formData.phoneNumber}</strong></p>
                    </Col>
                  </Row>
                  <Row className="mb-4">
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.licenseNumber}</p>
                      <p className="fs-6"><strong>{formData.licenseNumber}</strong></p>
                    </Col>
                    <Col md={6} className="mb-3">
                      <p className="text-muted mb-1">{t.location}</p>
                      <p className="fs-6"><strong>{formData.location}</strong></p>
                    </Col>
                  </Row>
                  <Row>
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
                  variant="primary" 
                  onClick={handleNextStep}
                  className="flex-grow-1"
                >
                  {t.next} <FontAwesomeIcon icon={faArrowRight} className="ms-2" />
                </Button>
              )}
              {currentStep === 4 && (
                <Button 
                  variant="primary" 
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
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            <FontAwesomeIcon icon={faGlobe} className="me-2" /> {t.selectLanguage}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <Button
            variant={currentLanguage === 'en' ? 'primary' : 'outline-primary'}
            className="m-2"
            onClick={() => {
              onLanguageChange('en');
              setShowLanguageSelector(false);
            }}
          >
            🇬🇧 {t.english}
          </Button>
          <Button
            variant={currentLanguage === 'hi' ? 'primary' : 'outline-primary'}
            className="m-2"
            onClick={() => {
              onLanguageChange('hi');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 {t.hindi}
          </Button>
          <Button
            variant={currentLanguage === 'pa' ? 'primary' : 'outline-primary'}
            className="m-2"
            onClick={() => {
              onLanguageChange('pa');
              setShowLanguageSelector(false);
            }}
          >
            🇵🇰 {t.punjabi}
          </Button>
          <Button
            variant={currentLanguage === 'ta' ? 'primary' : 'outline-primary'}
            className="m-2"
            onClick={() => {
              onLanguageChange('ta');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 {t.tamil}
          </Button>
          <Button
            variant={currentLanguage === 'mr' ? 'primary' : 'outline-primary'}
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

export default BankerSignup;
