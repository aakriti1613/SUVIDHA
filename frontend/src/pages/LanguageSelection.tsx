import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { GlobeAltIcon } from '@heroicons/react/24/outline';

const languages = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
];

const LanguageSelection = () => {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const [selectedLang, setSelectedLang] = useState<string | null>(null);

  const handleLanguageSelect = (langCode: string) => {
    setSelectedLang(langCode);
    i18n.changeLanguage(langCode);
    
    // Store language preference
    localStorage.setItem('language', langCode);
    
    // Navigate to login after a brief delay
    setTimeout(() => {
      navigate('/login');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl w-full"
      >
        {/* Welcome Section */}
        <div className="text-center mb-12 text-white">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <GlobeAltIcon className="h-24 w-24 mx-auto mb-6 text-white drop-shadow-lg" />
            <h1 className="text-6xl font-bold mb-4 drop-shadow-lg">SUVIDHA</h1>
            <p className="text-2xl mb-2 drop-shadow-md">Utility Services Kiosk</p>
            <p className="text-xl opacity-90 drop-shadow-md">Please select your preferred language</p>
            <p className="text-lg mt-2 opacity-80">कृपया अपनी पसंदीदा भाषा चुनें</p>
          </motion.div>
        </div>

        {/* Language Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {languages.map((lang, index) => (
            <motion.div
              key={lang.code}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleLanguageSelect(lang.code)}
              className={`
                bg-white/95 backdrop-blur-lg rounded-2xl p-8 cursor-pointer
                shadow-2xl border-4 transition-all duration-300
                ${selectedLang === lang.code 
                  ? 'border-blue-500 shadow-blue-500/50' 
                  : 'border-transparent hover:border-white/50'
                }
              `}
            >
              <div className="flex items-center gap-6">
                <div className="text-6xl">{lang.flag}</div>
                <div className="flex-1">
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">{lang.nativeName}</h3>
                  <p className="text-xl text-gray-600">{lang.name}</p>
                </div>
                {selectedLang === lang.code && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-8 text-white/80"
        >
          <p className="text-sm">Touch to select your language</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LanguageSelection;


