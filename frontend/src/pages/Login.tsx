import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { 
  PhoneIcon, 
  KeyIcon, 
  GlobeAltIcon,
  CheckCircleIcon,
  BoltIcon
} from '@heroicons/react/24/outline';

interface LoginForm {
  phoneNumber: string;
  otp?: string;
}

const languages = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
];

const Login = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(
    localStorage.getItem('language') || 'en'
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const handleLanguageChange = (langCode: string) => {
    setSelectedLanguage(langCode);
    i18n.changeLanguage(langCode);
    localStorage.setItem('language', langCode);
    setShowLanguageSelector(false);
    toast.success(`Language changed to ${languages.find(l => l.code === langCode)?.nativeName}`);
  };

  const onPhoneSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/send-otp', { phoneNumber: data.phoneNumber });
      setPhoneNumber(data.phoneNumber);
      setStep('otp');
      toast.success(t('auth.otpSent'));
    } catch (error: any) {
      console.error('Send OTP error:', error);
      if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        toast.error('Cannot connect to server. Please check if the backend is running.');
      } else {
        toast.error(error.response?.data?.message || error.message || 'Failed to send OTP');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onOtpSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', {
        phoneNumber,
        otp: data.otp,
      });
      if (response.data.token && response.data.user) {
        login(response.data.token, response.data.user);
        toast.success(t('auth.loginSuccess'));
        navigate('/');
      } else {
        toast.error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Verify OTP error:', error);
      if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        toast.error('Cannot connect to server. Please check if the backend is running.');
      } else {
        toast.error(error.response?.data?.message || error.message || t('auth.invalidOtp'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const currentLanguage = languages.find(l => l.code === selectedLanguage) || languages[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-yellow-400/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-radial from-white/5 to-transparent"
        />
      </div>

      {/* Main Content Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-center"
      >
        {/* Language Selector - Left Side */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="lg:col-span-1"
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-white/30 p-6">
            <div className="text-center mb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg"
              >
                <GlobeAltIcon className="h-10 w-10 text-white" />
              </motion.div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Language</h2>
              <p className="text-sm text-gray-600">भाषा चुनें</p>
            </div>

            <div className="space-y-3">
              {languages.map((lang, index) => (
                <motion.button
                  key={lang.code}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl transition-all ${
                    selectedLanguage === lang.code
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg transform scale-105'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-2 border-transparent hover:border-gray-200'
                  }`}
                >
                  <span className="text-3xl">{lang.flag}</span>
                  <div className="flex-1 text-left">
                    <div className="font-bold text-lg">{lang.nativeName}</div>
                    <div className={`text-sm ${selectedLanguage === lang.code ? 'opacity-90' : 'opacity-60'}`}>
                      {lang.name}
                    </div>
                  </div>
                  {selectedLanguage === lang.code && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-6 h-6 bg-white rounded-full flex items-center justify-center"
                    >
                      <CheckCircleIcon className="h-5 w-5 text-blue-600" />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Current Language Display */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-6 pt-6 border-t border-gray-200"
            >
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <span>Current:</span>
                <span className="font-bold text-gray-900">{currentLanguage.flag} {currentLanguage.nativeName}</span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Login Card - Right Side */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="lg:col-span-2"
        >
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-white/30 p-8">
            {/* Logo and Title */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg"
              >
                <BoltIcon className="h-12 w-12 text-white" />
              </motion.div>
              <motion.h1
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2"
              >
                SUVIDHA
              </motion.h1>
              <motion.p
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-lg text-gray-600 font-medium"
              >
                {t('auth.enterPhone')}
              </motion.p>
              <motion.p
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-sm text-gray-500 mt-1"
              >
                Utility Services Kiosk
              </motion.p>
            </div>

            {/* Form */}
            <AnimatePresence mode="wait">
              {step === 'phone' ? (
                <motion.form
                  key="phone"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleSubmit(onPhoneSubmit)}
                  className="space-y-6"
                >
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <PhoneIcon className="h-6 w-6" />
                      </div>
                      <Input
                        label={t('auth.phoneNumber')}
                        type="tel"
                        placeholder="+91 9876543210"
                        className="pl-12"
                        {...register('phoneNumber', {
                          required: t('auth.phoneNumber') + ' is required',
                          pattern: {
                            value: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
                            message: 'Invalid phone number',
                          },
                        })}
                        error={errors.phoneNumber?.message}
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.9 }}
                  >
                    <Button type="submit" className="w-full py-4 text-lg font-bold shadow-lg" isLoading={isLoading}>
                      <span className="flex items-center justify-center gap-2">
                        <span>{t('auth.sendOtp')}</span>
                        <motion.svg
                          animate={{ x: [0, 5, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </motion.svg>
                      </span>
                    </Button>
                  </motion.div>
                </motion.form>
              ) : (
                <motion.form
                  key="otp"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleSubmit(onOtpSubmit)}
                  className="space-y-6"
                >
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border-2 border-blue-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircleIcon className="h-7 w-7 text-green-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">{t('auth.otpSent')}</p>
                        <p className="text-lg font-bold text-gray-900">{phoneNumber}</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <KeyIcon className="h-6 w-6" />
                      </div>
                      <Input
                        label={t('auth.otp')}
                        type="text"
                        placeholder="123456"
                        maxLength={6}
                        className="pl-12 text-center text-2xl font-bold tracking-widest"
                        {...register('otp', {
                          required: t('auth.otp') + ' is required',
                          pattern: {
                            value: /^[0-9]{6}$/,
                            message: 'OTP must be 6 digits',
                          },
                        })}
                        error={errors.otp?.message}
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex gap-4"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setStep('phone')}
                    >
                      {t('common.back')}
                    </Button>
                    <Button type="submit" className="flex-1 py-4 text-lg font-bold shadow-lg" isLoading={isLoading}>
                      {t('auth.verifyOtp')}
                    </Button>
                  </motion.div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Footer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-8 text-center"
            >
              <p className="text-sm text-gray-500">
                Secure login with OTP verification
              </p>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* Mascot Character - Bottom Center */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10"
      >
        <div className="relative">
          <motion.div
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-24 h-24 bg-white/20 backdrop-blur-lg rounded-full flex items-center justify-center shadow-xl border-2 border-white/30"
          >
            <svg className="w-16 h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="45" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
              <circle cx="35" cy="40" r="5" fill="#333"/>
              <circle cx="65" cy="40" r="5" fill="#333"/>
              <path d="M 30 60 Q 50 75 70 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
              <path d="M 20 30 Q 30 15 40 25 Q 50 10 60 25 Q 70 15 80 30" stroke="#8B4513" strokeWidth="4" fill="none" strokeLinecap="round"/>
            </svg>
          </motion.div>
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-primary text-white px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap shadow-lg">
            Suvi
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
