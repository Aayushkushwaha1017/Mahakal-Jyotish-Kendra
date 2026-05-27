import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  MapPin, 
  Calendar, 
  Star, 
  Moon, 
  Sun, 
  ArrowRight, 
  Menu, 
  X, 
  MessageCircle,
  ShieldCheck,
  Award,
  Sparkles,
  Send,
  User,
  Compass,
  FileText,
  Clock,
  HelpCircle
} from 'lucide-react';

export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('analyzer'); // 'analyzer' or 'chat'
  
  // Custom contact details
  const panditName = "आचार्य दुर्गेश तिवारी";
  const panditPhone = "+91 98765 43210";
  const panditLocation = "मंगलनाथ मार्ग, उज्जैन (म.प्र.)";

  // Tab 1: Dosh Analyzer State
  const [birthDetails, setBirthDetails] = useState({
    name: '',
    dob: '',
    tob: '',
    pob: '',
    problemType: 'विवाह में विलंब (Delay in Marriage)'
  });
  const [analyzerResult, setAnalyzerResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Tab 2: Chat with Acharya State
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'model',
      text: `कल्याण हो यजमान! मैं उज्जैन से आचार्य दुर्गेश तिवारी हूँ। आज आपकी कुंडली, कालसर्प दोष, मंगल दोष या अन्य किसी ग्रह बाधा के संबंध में क्या शंका है? निःसंकोच पूछें।`
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isChatLoading]);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Safe Gemini API Call with Exponential Backoff
  const callGeminiAPI = async (userQuery, customSystemPrompt) => {
    const apiKey = ""; // Canvas will securely inject the API Key during runtime
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: {
        parts: [{ text: customSystemPrompt }]
      }
    };

    let retries = 3;
    let delay = 1000;
    while (retries > 0) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error(`HTTP Error Status: ${response.status}`);
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
        throw new Error("Empty response payload from Gemini API");
      } catch (error) {
        retries--;
        if (retries === 0) throw error;
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Double the delay for exponential backoff
      }
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!birthDetails.name || !birthDetails.dob) {
      return;
    }
    setIsAnalyzing(true);
    setAnalyzerResult('');

    const systemPrompt = `
      तुम उज्जैन के सिद्ध ज्योतिषाचार्य '${panditName}' हो। तुम्हारे पास वैदिक ज्योतिष, लाल किताब, और ग्रहों की शांति का ३०+ वर्षों का अनुभव है।
      यजमान ने अपनी कुंडली का विवरण और मुख्य समस्या साझा की है।
      इस विवरण का वैदिक ज्योतिष के अनुसार गहरा विश्लेषण करो।
      उत्तर को निम्नलिखित प्रारूप में सजाकर दो (Markdown का उपयोग करें):
      1. **वैदिक मंगल कामना**: "जय श्री महाकाल, कल्याण हो! मैं आचार्य दुर्गेश तिवारी आपका स्वागत करता हूँ।" से शुरुआत करें।
      2. **ग्रह स्थिति विश्लेषण**: बताएं कि राहु-केतु, मंगल या शनि की क्या संभावित स्थिति इस समस्या का कारण हो सकती है (जैसे कालसर्प दोष या मंगल दोष)।
      3. **प्रभाव**: इस दोष के कारण यजमान के जीवन पर क्या प्रभाव पड़ रहा है।
      4. **वैदिक एवं तांत्रिक उपाय**: ३-४ विशेष और अचूक उपाय बताएं (जैसे उज्जैन मंगलनाथ में भात पूजा, महाकालेश्वर में नाग-नागिन अर्पण, महामृत्युंजय जाप, या विशिष्ट दान)।
      5. **आश्वासन**: यजमान को सकारात्मक ऊर्जा और सांत्वना दें।

      भाषा अत्यंत आदरपूर्ण, शुद्ध हिंदी, और आध्यात्मिक होनी चाहिए।
    `;

    const userQuery = `
      नाम: ${birthDetails.name}
      जन्म तिथि: ${birthDetails.dob}
      जन्म समय: ${birthDetails.tob || 'ज्ञात नहीं'}
      जन्म स्थान: ${birthDetails.pob || 'ज्ञात नहीं'}
      मुख्य समस्या: ${birthDetails.problemType}
    `;

    try {
      const responseText = await callGeminiAPI(userQuery, systemPrompt);
      setAnalyzerResult(responseText);
    } catch (err) {
      setAnalyzerResult("क्षमा करें यजमान, ग्रहों की गणना में कुछ व्यवधान आया है। कृपया कुछ क्षणों के पश्चात पुनः प्रयास करें या सीधे हमारे नंबर पर कॉल करें।");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async (customMessage = null) => {
    const textToSend = customMessage || chatInput;
    if (!textToSend.trim()) return;

    const newHistory = [...chatHistory, { role: 'user', text: textToSend }];
    setChatHistory(newHistory);
    setChatInput('');
    setIsChatLoading(true);

    const systemPrompt = `
      तुम '${panditName}' हो, जो कि उज्जैन के अत्यंत विद्वान और विनम्र ज्योतिषाचार्य हैं।
      यजमान तुमसे ज्योतिषीय मार्गदर्शन मांग रहे हैं।
      हमेशा उत्तर की शुरुआत "कल्याण हो!" या "जय श्री महाकाल! मैं आचार्य दुर्गेश तिवारी आपकी सेवा में तत्पर हूँ।" जैसे पावन शब्दों से करें।
      उनके प्रश्नों का उत्तर अत्यंत सरल और आदरपूर्ण हिंदी में दें। कालसर्प दोष, मंगल दोष, विवाह विलंब, व्यापार हानि, नजर दोष आदि के ज्योतिषीय समाधान बताएं।
      यदि समस्या गंभीर हो, तो उन्हें उज्जैन आकर अनुष्ठान कराने की सलाह दें।
      प्रतिक्रिया को आकर्षक, समझने में आसान और पैराग्राफ या बुलेट्स में रखें।
    `;

    try {
      const responseText = await callGeminiAPI(textToSend, systemPrompt);
      setChatHistory([...newHistory, { role: 'model', text: responseText }]);
    } catch (err) {
      setChatHistory([...newHistory, { role: 'model', text: "यजमान, तकनीकी बाधा के कारण मैं आपकी बात सुन नहीं पाया। कृपा करके दोबारा पूछें।" }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Pre-configured questions for easy clicking
  const quickQuestions = [
    "कालसर्प दोष के लक्षण क्या हैं?",
    "मंगल भात पूजा उज्जैन में ही क्यों होती है?",
    "विवाह में विलंब दूर करने के उपाय बताएं",
    "घर में सुख-समृद्धि के लिए कौन सी पूजा करें?"
  ];

  const services = [
    {
      title: "कालसर्प दोष निवारण",
      description: "उज्जैन के सिद्ध पंडितों द्वारा वैदिक मंत्रोच्चार के साथ संपूर्ण कालसर्प दोष शांति पूजा।",
      icon: <Moon className="w-8 h-8 text-orange-500" />
    },
    {
      title: "मंगल भात पूजा (मंगलनाथ)",
      description: "मंगल दोष की शांति हेतु विश्व प्रसिद्ध मंगलनाथ मंदिर में विशेष भात पूजा एवं अनुष्ठान।",
      icon: <Sun className="w-8 h-8 text-orange-500" />
    },
    {
      title: "नवग्रह शांति अनुष्ठान",
      description: "जीवन में आ रही बाधाओं को दूर करने और ग्रहों की शांति के लिए विशेष पूजा।",
      icon: <Star className="w-8 h-8 text-orange-500" />
    },
    {
      title: "महामृत्युंजय जाप",
      description: "स्वास्थ्य, आयु और रोगों से मुक्ति के लिए सवा लाख महामृत्युंजय मंत्र का जाप।",
      icon: <ShieldCheck className="w-8 h-8 text-orange-500" />
    }
  ];

  return (
    <div className="font-sans bg-amber-50 text-slate-800 min-h-screen">
      {/* Top Bar - Contact Info */}
      <div className="bg-orange-600 text-white text-sm py-2 px-4 hidden md:flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <span className="flex items-center font-semibold"><Phone className="w-4 h-4 mr-2 animate-bounce" /> {panditName}: {panditPhone}</span>
          <span className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> {panditLocation}</span>
        </div>
        <div>
          <span className="font-medium">आचार्य जी से तुरंत नि:शुल्क परामर्श लें |</span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md py-3' : 'bg-white/95 py-4'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <span className="text-3xl text-orange-600 font-bold flex items-center gap-2 cursor-pointer">
              <span className="text-4xl animate-pulse">ॐ</span> 
              <span className="font-serif tracking-wide text-2xl md:text-3xl">महादेव ज्योतिष केंद्र</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8 font-medium text-gray-700">
            <a href="#" className="hover:text-orange-600 transition">मुख पृष्ठ</a>
            <a href="#about-pandit" className="hover:text-orange-600 transition">आचार्य जी का परिचय</a>
            <a href="#ai-consultation" className="text-orange-600 font-semibold flex items-center gap-1 hover:text-orange-700 transition">
              <Sparkles className="w-4 h-4 animate-bounce" /> AI ज्योतिष परामर्श
            </a>
            <a href="#services" className="hover:text-orange-600 transition">हमारी सेवाएं</a>
            <a href="#contact" className="hover:text-orange-600 transition">संपर्क करें</a>
            
            <a 
              href={`tel:${panditPhone}`}
              className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-2.5 rounded-full font-semibold shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:-translate-y-0.5 transition-all flex items-center"
            >
              <Phone className="w-4 h-4 mr-2" /> पूजा बुक करें
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-gray-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-gray-100 flex flex-col py-4 px-6 space-y-4 font-medium">
            <a href="#" className="text-gray-800 hover:text-orange-600" onClick={() => setMobileMenuOpen(false)}>मुख पृष्ठ</a>
            <a href="#about-pandit" className="text-gray-800 hover:text-orange-600" onClick={() => setMobileMenuOpen(false)}>आचार्य जी का परिचय</a>
            <a href="#ai-consultation" className="text-orange-600 flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
              <Sparkles className="w-4 h-4" /> AI ज्योतिष परामर्श
            </a>
            <a href="#services" className="text-gray-800 hover:text-orange-600" onClick={() => setMobileMenuOpen(false)}>हमारी सेवाएं</a>
            <a href="#contact" className="text-gray-800 hover:text-orange-600" onClick={() => setMobileMenuOpen(false)}>संपर्क करें</a>
            <a 
              href={`tel:${panditPhone}`} 
              className="bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center justify-center"
            >
              <Phone className="w-4 h-4 mr-2" /> अभी कॉल करें
            </a>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-orange-900 via-red-900 to-slate-900 text-white overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay"></div>
        <div className="absolute top-20 right-10 w-64 h-64 bg-orange-500 rounded-full mix-blend-screen filter blur-[100px] opacity-50"></div>
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-red-600 rounded-full mix-blend-screen filter blur-[120px] opacity-40"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-block px-4 py-1.5 rounded-full border border-orange-400/50 bg-orange-500/20 text-orange-200 text-sm font-semibold tracking-wider backdrop-blur-sm">
              ✨ श्री महाकालेश्वर की नगरी उज्जैन
            </div>
            <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight">
              कालसर्प एवं मंगल दोष की <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400 font-serif">वैदिक शांति पूजा</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-200 leading-relaxed max-w-lg">
              उज्जैन के प्रतिष्ठित ज्योतिषाचार्य <strong>{panditName}</strong> द्वारा शास्त्रोक्त विधि से कालसर्प दोष, मंगल भात पूजा और नवग्रह शांति अनुष्ठान संपन्न कराएं।
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <a href="#ai-consultation" className="bg-gradient-to-r from-yellow-500 to-orange-500 text-slate-900 px-8 py-3.5 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-105 transition-transform flex items-center justify-center cursor-pointer">
                AI कुंडली विश्लेषण <Sparkles className="ml-2 w-5 h-5" />
              </a>
              <a 
                href={`tel:${panditPhone}`} 
                className="border-2 border-white/30 hover:border-white hover:bg-white/10 px-8 py-3.5 rounded-full font-bold text-lg transition-all flex items-center justify-center"
              >
                <Phone className="mr-2 w-5 h-5" /> आचार्य जी से बात करें
              </a>
            </div>
          </div>
          
          {/* Hero Feature Card */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-yellow-500 rounded-2xl transform rotate-3 opacity-50 blur-sm"></div>
            <div className="relative bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl">
              <h3 className="text-2xl font-serif font-bold text-center mb-6 text-yellow-400 border-b border-white/20 pb-4">
                प्रमुख अनुष्ठान
              </h3>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="bg-orange-500/20 p-2 rounded-full mr-3 mt-1 text-yellow-400">
                    <Star className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-lg">कालसर्प दोष पूजा</strong>
                    <span className="text-gray-300 text-sm">पूर्ण वैदिक विधि एवं रुद्राभिषेक के साथ</span>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="bg-orange-500/20 p-2 rounded-full mr-3 mt-1 text-yellow-400">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-lg">मंगलनाथ भात पूजा</strong>
                    <span className="text-gray-300 text-sm">विवाह में देरी और मंगल दोष निवारण</span>
                  </div>
                </li>
                <li className="flex items-start">
                  <div className="bg-orange-500/20 p-2 rounded-full mr-3 mt-1 text-yellow-400">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-lg">कुंभ विवाह / अर्क विवाह</strong>
                    <span className="text-gray-300 text-sm">वैवाहिक दोषों की शांति हेतु</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Meet Acharya Section (Directly Displays Pandit Ji's Portrait and details) */}
      <div id="about-pandit" className="py-20 bg-white border-b border-orange-100 scroll-mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-12 gap-12 items-center">
            
            {/* Pandit Ji Photo with traditional framing */}
            <div className="md:col-span-5 relative flex justify-center">
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-yellow-400 via-orange-500 to-red-600 opacity-90 blur-md"></div>
              <div className="relative bg-amber-50 p-3 rounded-2xl shadow-2xl border-4 border-yellow-400 max-w-sm w-full">
                <img 
                  src="durgeshji photo.jpg" 
                  alt="Aacharya Durgesh Tiwari"
                  onError={(e) => {
                    // Fallback visual illustration in case the exact local file name lookup behaves differently
                    e.target.style.display = 'none';
                    document.getElementById('fallback-avatar').classList.remove('hidden');
                  }}
                  className="rounded-xl w-full h-[450px] object-cover shadow-inner"
                />
                {/* Fallback elegant illustration */}
                <div id="fallback-avatar" className="hidden rounded-xl w-full h-[450px] bg-gradient-to-b from-orange-500 to-red-700 flex flex-col items-center justify-center text-white text-center p-6">
                  <span className="text-6xl mb-4">ॐ</span>
                  <h4 className="text-2xl font-bold font-serif">{panditName}</h4>
                  <p className="text-sm text-orange-200 mt-2">विद्वान ज्योतिषाचार्य, उज्जैन</p>
                </div>
                
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-red-600 to-orange-600 text-white font-serif font-bold text-center py-2 px-6 rounded-full shadow-lg border-2 border-yellow-300 whitespace-nowrap text-lg">
                  {panditName}
                </div>
              </div>
            </div>

            {/* Pandit Ji Profile Description */}
            <div className="md:col-span-7 space-y-6">
              <span className="text-orange-600 font-bold tracking-widest text-sm uppercase block">आचार्य जी का परिचय</span>
              <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-900 leading-tight">
                परम श्रद्धेय {panditName} जी 
              </h2>
              <div className="w-20 h-1.5 bg-orange-500 rounded-full"></div>
              
              <p className="text-lg text-gray-700 leading-relaxed">
                अवंतिका नगरी (उज्जैन) के सुप्रसिद्ध एवं सिद्धहस्त वैदिक विद्वान <strong>आचार्य दुर्गेश तिवारी जी</strong> अपने अलौकिक ज्योतिषीय मार्गदर्शन और शास्त्रोक्त पूजा पद्धतियों के लिए जाने जाते हैं।
              </p>
              
              <p className="text-gray-600 leading-relaxed">
                आचार्य जी विगत कई वर्षों से उज्जैन के पवित्र क्षिप्रा तट, श्री महाकालेश्वर मंदिर परिसर एवं प्रसिद्ध मंगलनाथ मंदिर में कालसर्प दोष निवारण, मंगल भात पूजा, अंगारक दोष निवारण, तथा महामृत्युंजय अनुष्ठान वैदिक मर्यादा और पूर्ण शुद्धि के साथ संपन्न करवा रहे हैं। देश-विदेश से हजारों यजमानों ने आचार्य जी के सानिध्य में पूजा करवाकर सुख-समृद्धि एवं मनचाहा फल प्राप्त किया है।
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">वेदांग निष्णात</h4>
                    <p className="text-xs text-gray-500">वैदिक कर्मकांड विशेषज्ञ</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">100% प्रामाणिक</h4>
                    <p className="text-xs text-gray-500">शास्त्रोक्त विधि विधान</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex flex-col sm:flex-row gap-4">
                <a 
                  href={`tel:${panditPhone}`}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-8 rounded-full text-center shadow-lg hover:shadow-orange-500/30 transition-all flex items-center justify-center gap-2 text-lg"
                >
                  <Phone className="w-5 h-5" /> अभी संपर्क करें: {panditPhone}
                </a>
                <a 
                  href={`https://wa.me/${panditPhone.replace(/[^0-9]/g, '')}?text=नमस्ते आचार्य दुर्गेश तिवारी जी, मैंने आपकी वेबसाइट देखी। मुझे ज्योतिषीय परामर्श और पूजा के मुहूर्त के बारे में जानकारी चाहिए।`}
                  target="_blank" 
                  rel="noreferrer"
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 px-8 rounded-full text-center shadow-lg hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2 text-lg"
                >
                  <MessageCircle className="w-5 h-5" /> WhatsApp पर जुड़ें
                </a>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* AI Consultation Section */}
      <div id="ai-consultation" className="py-20 bg-gradient-to-b from-amber-50 to-orange-50 relative scroll-mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-orange-100 text-orange-800 text-sm font-semibold mb-3 border border-orange-200">
              <Sparkles className="w-4 h-4 text-orange-600 animate-spin" /> दिव्य वैदिक चेतना व तकनीक का संगम
            </span>
            <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-900 mb-4">
              आचार्य दुर्गेश तिवारी - AI ज्योतिष परामर्श केंद्र
            </h2>
            <div className="w-24 h-1.5 bg-gradient-to-r from-orange-500 to-red-500 mx-auto rounded-full mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              अपनी जन्मपत्रिका का तुरंत वैदिक विश्लेषण प्राप्त करें या सीधे आचार्य दुर्गेश तिवारी जी के दिव्य कृत्रिम स्वरूप से अपनी शंकाओं का समाधान पाएं।
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-10">
            <div className="bg-orange-100/60 p-1.5 rounded-full border border-orange-200/50 flex space-x-2">
              <button 
                onClick={() => setActiveTab('analyzer')}
                className={`px-6 py-3 rounded-full font-bold text-sm md:text-base flex items-center gap-2 transition-all duration-300 ${activeTab === 'analyzer' ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md' : 'text-orange-950 hover:bg-orange-200/50'}`}
              >
                <Compass className="w-5 h-5" /> त्वरित कुंडली व दोष विश्लेषण
              </button>
              <button 
                onClick={() => setActiveTab('chat')}
                className={`px-6 py-3 rounded-full font-bold text-sm md:text-base flex items-center gap-2 transition-all duration-300 ${activeTab === 'chat' ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md' : 'text-orange-950 hover:bg-orange-200/50'}`}
              >
                <MessageCircle className="w-5 h-5" /> आचार्य AI से सीधा संवाद
              </button>
            </div>
          </div>

          {/* Tab Content Rendering */}
          <div className="bg-white rounded-3xl shadow-2xl shadow-orange-900/10 border border-orange-100 overflow-hidden min-h-[500px]">
            {activeTab === 'analyzer' ? (
              // Tab 1: Dosh Analyzer Interface
              <div className="grid md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-orange-100 h-full">
                {/* Form Input Block */}
                <form onSubmit={handleAnalyze} className="p-8 md:col-span-2 space-y-6">
                  <h3 className="text-xl font-bold font-serif text-orange-900 flex items-center gap-2 border-b border-orange-100 pb-3">
                    <FileText className="w-5 h-5 text-orange-500" /> यजमान जन्म विवरण दर्ज करें
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">पूरा नाम (Full Name) *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="जैसे: राहुल शर्मा"
                        value={birthDetails.name}
                        onChange={(e) => setBirthDetails({...birthDetails, name: e.target.value})}
                        className="w-full px-4 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-amber-50/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">जन्म तिथि (Date of Birth) *</label>
                      <input 
                        type="date" 
                        required
                        value={birthDetails.dob}
                        onChange={(e) => setBirthDetails({...birthDetails, dob: e.target.value})}
                        className="w-full px-4 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-amber-50/20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">जन्म समय (Time) </label>
                        <input 
                          type="time" 
                          value={birthDetails.tob}
                          onChange={(e) => setBirthDetails({...birthDetails, tob: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-amber-50/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">जन्म स्थान (Place)</label>
                        <input 
                          type="text" 
                          placeholder="जैसे: उज्जैन"
                          value={birthDetails.pob}
                          onChange={(e) => setBirthDetails({...birthDetails, pob: e.target.value})}
                          className="w-full px-4 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-amber-50/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">मुख्य ज्योतिषीय चिंता (Primary Concern)</label>
                      <select 
                        value={birthDetails.problemType}
                        onChange={(e) => setBirthDetails({...birthDetails, problemType: e.target.value})}
                        className="w-full px-4 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-amber-50/20"
                      >
                        <option>विवाह में विलंब (Delay in Marriage)</option>
                        <option>कालसर्प दोष के लक्षण (Symptoms of Kaal Sarp)</option>
                        <option>मंगल दोष शांति (Mangal Dosh / Bhaat Puja)</option>
                        <option>व्यवसाय एवं नौकरी बाधा (Career & Business Obstacles)</option>
                        <option>स्वास्थ्य कष्ट एवं नजर दोष (Health & Evil Eye)</option>
                        <option>संतान प्राप्ति एवं पारिवारिक अशांति (Family issues)</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={isAnalyzing}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 flex items-center justify-center gap-2"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>कुंडली की गणना हो रही है...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>कुंडली दोष व उपाय विश्लेषण करें</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Analysis Result Output Display */}
                <div className="p-8 md:col-span-3 bg-orange-50/20 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold font-serif text-orange-900 flex items-center gap-2 border-b border-orange-100 pb-3 mb-6">
                      <Compass className="w-5 h-5 text-orange-500" /> आचार्य {panditName} की दिव्य गणना
                    </h3>

                    {isAnalyzing ? (
                      <div className="flex flex-col items-center justify-center py-16 space-y-4">
                        <div className="relative">
                          <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-600 rounded-full animate-spin"></div>
                          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-orange-600">ॐ</span>
                        </div>
                        <p className="text-orange-800 font-semibold animate-pulse">ग्रह-नक्षत्रों की दशा जांची जा रही है...</p>
                        <p className="text-sm text-gray-500 italic">"राहु, केतु और मंगल के प्रभाव का विश्लेषण हो रहा है"</p>
                      </div>
                    ) : analyzerResult ? (
                      <div className="prose prose-orange max-w-none text-slate-800 space-y-4 overflow-y-auto max-h-[400px] pr-2">
                        {analyzerResult.split('\n').map((line, idx) => {
                          if (line.startsWith('**') || line.startsWith('###') || line.startsWith('##')) {
                            return <p key={idx} className="font-bold text-orange-950 mt-4 font-serif text-lg">{line.replace(/\*|#/g, '')}</p>;
                          }
                          return <p key={idx} className="leading-relaxed text-sm md:text-base">{line}</p>;
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center py-16 text-gray-400 space-y-4">
                        <Compass className="w-16 h-16 text-orange-200" />
                        <div>
                          <p className="font-semibold text-lg text-gray-600">कोई विवरण अभी विश्लेषित नहीं हुआ है</p>
                          <p className="text-sm max-w-sm mx-auto mt-1">बाईं तरफ यजमान का विवरण भरें और 'कुंडली दोष व उपाय विश्लेषण करें' पर क्लिक करें।</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {analyzerResult && !isAnalyzing && (
                    <div className="mt-8 pt-4 border-t border-orange-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-orange-100/40 p-4 rounded-2xl">
                      <p className="text-xs text-orange-950 font-medium">✨ क्या आप इस उपाय के लिए संपूर्ण महापूजा उज्जैन में करवाना चाहते हैं?</p>
                      <a 
                        href={`https://wa.me/${panditPhone.replace(/[^0-9]/g, '')}?text=नमस्ते आचार्य दुर्गेश तिवारी जी, मैंने आपकी वेबसाइट पर AI कुंडली विश्लेषण किया है। मेरा नाम ${birthDetails.name} है और मैं अपने दोषों के निवारण हेतु पूजा बुक करना चाहता हूँ।`}
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 shadow"
                      >
                        <MessageCircle className="w-4 h-4" /> पूजा हेतु WhatsApp पर बात करें
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Tab 2: Chat Interface
              <div className="flex flex-col h-[600px]">
                {/* Chat Header */}
                <div className="p-4 bg-gradient-to-r from-orange-500/10 to-red-500/10 border-b border-orange-100 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-lg border-2 border-orange-200">
                      आ
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 font-serif">आचार्य दुर्गेश तिवारी</h4>
                      <p className="text-xs text-green-600 flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full inline-block animate-ping"></span> अभी सक्रिय (AI स्वरूप)</p>
                    </div>
                  </div>
                  <HelpCircle className="w-5 h-5 text-orange-400" />
                </div>

                {/* Chat Scroll Window */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-amber-50/10">
                  {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${msg.role === 'user' ? 'bg-slate-700 text-white' : 'bg-orange-500 text-white'}`}>
                          {msg.role === 'user' ? <User className="w-4 h-4" /> : 'आ'}
                        </div>
                        <div className={`p-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${msg.role === 'user' ? 'bg-orange-500 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-orange-100 rounded-tl-none'}`}>
                          <div className="prose prose-sm max-w-none">
                            {msg.text.split('\n').map((line, lIdx) => (
                              <p key={lIdx} className="mb-1">{line}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-3 max-w-[85%]">
                        <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-bold">आ</div>
                        <div className="bg-white text-slate-500 border border-orange-100 p-4 rounded-2xl rounded-tl-none text-sm flex items-center gap-2">
                          <div className="flex space-x-1">
                            <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                          </div>
                          <span>आचार्य जी परामर्श लिख रहे हैं...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Preconfigured Fast Questions */}
                <div className="px-6 py-3 border-t border-orange-100 bg-amber-50/20 overflow-x-auto flex gap-2 whitespace-nowrap scrollbar-none">
                  {quickQuestions.map((q, qIdx) => (
                    <button 
                      key={qIdx}
                      onClick={() => handleSendMessage(q)}
                      className="px-4 py-1.5 bg-white hover:bg-orange-100 border border-orange-200 text-orange-950 rounded-full text-xs font-semibold transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Input Bar */}
                <div className="p-4 border-t border-orange-100 bg-white flex gap-2">
                  <input 
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="जैसे: मंगल दोष का शांति विधान क्या है?"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-amber-50/10 text-sm md:text-base"
                  />
                  <button 
                    onClick={() => handleSendMessage()}
                    disabled={isChatLoading || !chatInput.trim()}
                    className="bg-orange-600 hover:bg-orange-700 text-white p-3 rounded-xl transition disabled:opacity-50"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-orange-50 rounded-2xl border border-orange-100">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2 font-serif">उज्जैन में संपन्न</h3>
              <p className="text-gray-600">सभी अनुष्ठान मोक्षदायिनी नगरी अवंतिका (उज्जैन) के पवित्र तीर्थों पर संपन्न कराए जाते हैं।</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-orange-50 rounded-2xl border border-orange-100">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2 font-serif">विद्वान आचार्य</h3>
              <p className="text-gray-600">सालों के अनुभव वाले सिद्ध कर्मकांडी और वैदिक ब्राह्मणों द्वारा शुद्ध उच्चारण के साथ पूजा।</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-orange-50 rounded-2xl border border-orange-100">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2 font-serif">100% प्रामाणिक</h3>
              <p className="text-gray-600">पूजा की संपूर्ण सामग्री शुद्ध और सात्विक होती है। यजमान की उपस्थिति में पूर्ण पारदर्शिता।</p>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div id="services" className="py-20 bg-amber-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-serif text-slate-900 mb-4">हमारी प्रमुख पूजा एवं अनुष्ठान</h2>
            <div className="w-24 h-1.5 bg-orange-500 mx-auto rounded-full mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              हम आपके ग्रह दोषों के अनुसार उचित मार्गदर्शन और वैदिक शांति अनुष्ठान प्रदान करते हैं।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgba(234,88,12,0.15)] transition-all duration-300 border border-orange-50 group hover:-translate-y-1">
                <div className="w-14 h-14 bg-orange-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3 font-serif">{service.title}</h3>
                <p className="text-gray-600 mb-6 line-clamp-3">{service.description}</p>
                <a href="#ai-consultation" className="text-orange-600 font-semibold flex items-center group-hover:text-red-600">
                  विस्तार से जानें <ArrowRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-orange-600"></div>
        {/* Geometric pattern overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-serif">
            अपनी कुंडली का नि:शुल्क विश्लेषण कराएं
          </h2>
          <p className="text-orange-100 text-lg mb-10">
            जानें कि क्या आपकी कुंडली में कालसर्प, मंगल या पितृ दोष है। आज ही हमारे आचार्य जी से संपर्क करें।
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <a 
              href={`tel:${panditPhone}`} 
              className="w-full sm:w-auto bg-white text-orange-600 px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:bg-orange-50 transition-colors flex items-center justify-center"
            >
              <Phone className="w-6 h-6 mr-2" /> {panditPhone}
            </a>
            <a 
              href={`https://wa.me/${panditPhone.replace(/[^0-9]/g, '')}?text=नमस्ते आचार्य दुर्गेश तिवारी जी, मैंने आपकी वेबसाइट देखी। मुझे आपसे ज्योतिषीय मार्गदर्शन चाहिए।`}
              target="_blank" 
              rel="noreferrer"
              className="w-full sm:w-auto bg-green-500 text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl hover:bg-green-600 transition-colors flex items-center justify-center"
            >
              <MessageCircle className="w-6 h-6 mr-2" /> WhatsApp पर बात करें
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-slate-300 py-16 border-t-4 border-orange-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <div className="text-3xl text-white font-bold flex items-center gap-2 mb-6">
              <span className="text-4xl text-orange-500">ॐ</span> 
              <span className="font-serif">महादेव ज्योतिष</span>
            </div>
            <p className="mb-6 leading-relaxed">
              उज्जैन का विश्वसनीय ज्योतिष केंद्र। हम वैदिक कर्मकांड, वास्तु और ज्योतिष परामर्श के लिए प्रतिबद्ध हैं।
            </p>
            <div className="flex space-x-4">
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-orange-500 cursor-pointer transition-colors text-white font-bold">FB</div>
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-orange-500 cursor-pointer transition-colors text-white font-bold">IG</div>
              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-orange-500 cursor-pointer transition-colors text-white font-bold">YT</div>
            </div>
          </div>
          
          <div>
            <h4 className="text-xl font-bold text-white mb-6 border-b border-slate-700 pb-2 inline-block font-serif">महत्वपूर्ण लिंक</h4>
            <ul className="space-y-3">
              <li><a href="#" className="hover:text-orange-400 transition-colors flex items-center"><ArrowRight className="w-4 h-4 mr-2" /> कालसर्प दोष पूजा</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors flex items-center"><ArrowRight className="w-4 h-4 mr-2" /> मंगल भात पूजा</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors flex items-center"><ArrowRight className="w-4 h-4 mr-2" /> रुद्राभिषेक</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors flex items-center"><ArrowRight className="w-4 h-4 mr-2" /> मुहूर्त एवं पंचांग</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-xl font-bold text-white mb-6 border-b border-slate-700 pb-2 inline-block font-serif">संपर्क जानकारी</h4>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin className="w-5 h-5 text-orange-500 mr-3 mt-1 flex-shrink-0" />
                <span>श्री महाकालेश्वर / मंगलनाथ मंदिर मार्ग,<br/>उज्जैन, मध्य प्रदेश - 456001</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-5 h-5 text-orange-500 mr-3 flex-shrink-0" />
                <span>{panditPhone}</span>
              </li>
              <li className="flex items-center">
                <Calendar className="w-5 h-5 text-orange-500 mr-3 flex-shrink-0" />
                <span>सोमवार - रविवार: सुबह 6:00 से रात 9:00</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} महादेव ज्योतिष केंद्र, उज्जैन. सर्वाधिकार सुरक्षित।</p>
        </div>
      </footer>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col space-y-3 z-50">
        <a href={`tel:${panditPhone}`} className="w-14 h-14 bg-orange-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-orange-700 hover:scale-110 transition-all">
          <Phone className="w-6 h-6" />
        </a>
        <a 
          href={`https://wa.me/${panditPhone.replace(/[^0-9]/g, '')}?text=नमस्ते आचार्य दुर्गेश तिवारी जी, मैंने आपकी वेबसाइट देखी। मुझे ज्योतिषीय मार्गदर्शन चाहिए।`} 
          target="_blank" 
          rel="noreferrer" 
          className="w-14 h-14 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 hover:scale-110 transition-all"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>
    </div>
  );
}