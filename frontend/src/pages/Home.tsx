import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Mascot from '../components/common/Mascot';
import { motion } from 'framer-motion';
import { BoltIcon, FireIcon, BeakerIcon } from '@heroicons/react/24/outline';

const Home = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const services = [
    {
      id: 'electricity',
      name: t('services.electricity'),
      icon: BoltIcon,
      color: 'text-yellow-500',
      bgColor: 'bg-gradient-to-br from-yellow-400 to-yellow-600',
      image: '⚡',
      description: 'Pay bills, view consumption, submit meter readings',
      path: '/services?type=electricity',
    },
    {
      id: 'gas',
      name: t('services.gas'),
      icon: FireIcon,
      color: 'text-orange-500',
      bgColor: 'bg-gradient-to-br from-orange-400 to-orange-600',
      image: '🔥',
      description: 'Manage gas connections and payments',
      path: '/services?type=gas',
    },
    {
      id: 'water',
      name: t('services.water'),
      icon: BeakerIcon,
      color: 'text-blue-500',
      bgColor: 'bg-gradient-to-br from-blue-400 to-blue-600',
      image: '💧',
      description: 'Water bill payments and services',
      path: '/services?type=water',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20"></div>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center"
        >
          <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-4">
            {t('common.welcome')} to <span className="text-primary">SUVIDHA</span>
          </h1>
          <p className="text-2xl md:text-3xl text-gray-600 mb-8">
            Your One-Stop Utility Services Kiosk
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/bills')}
              className="px-8 py-4 bg-primary text-white text-xl font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              Pay Bills
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/complaints')}
              className="px-8 py-4 bg-white text-primary text-xl font-bold rounded-xl shadow-lg hover:shadow-xl border-2 border-primary transition-all"
            >
              Register Complaint
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Services Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">{t('services.selectService')}</h2>
          <p className="text-xl text-gray-600">Choose a service to get started</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <Card
                  hover
                  onClick={() => navigate(service.path)}
                  className="text-center cursor-pointer h-full flex flex-col"
                >
                  <div className={`inline-flex p-6 rounded-full ${service.bgColor} mb-6 mx-auto`}>
                    <span className="text-6xl">{service.image}</span>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">{service.name}</h3>
                  <p className="text-gray-600 mb-6 flex-1">{service.description}</p>
                  <div className="flex gap-4 justify-center">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/bills?type=${service.id}`);
                      }}
                      className="px-6 py-2 bg-primary text-white rounded-lg font-medium"
                    >
                      View Bills
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/services?type=${service.id}`);
                      }}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium"
                    >
                      Services
                    </motion.button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <Card className="text-center p-6 cursor-pointer hover:shadow-xl transition-all" onClick={() => navigate('/status')}>
            <div className="text-4xl mb-3">📊</div>
            <h4 className="font-bold text-gray-900 mb-2">Track Status</h4>
            <p className="text-sm text-gray-600">Check request status</p>
          </Card>
          <Card className="text-center p-6 cursor-pointer hover:shadow-xl transition-all" onClick={() => navigate('/documents')}>
            <div className="text-4xl mb-3">📁</div>
            <h4 className="font-bold text-gray-900 mb-2">Documents</h4>
            <p className="text-sm text-gray-600">Manage documents</p>
          </Card>
          <Card className="text-center p-6 cursor-pointer hover:shadow-xl transition-all" onClick={() => navigate('/complaints')}>
            <div className="text-4xl mb-3">📞</div>
            <h4 className="font-bold text-gray-900 mb-2">Complaints</h4>
            <p className="text-sm text-gray-600">Register complaint</p>
          </Card>
          <Card className="text-center p-6 cursor-pointer hover:shadow-xl transition-all" onClick={() => navigate('/bills')}>
            <div className="text-4xl mb-3">💳</div>
            <h4 className="font-bold text-gray-900 mb-2">Pay Bills</h4>
            <p className="text-sm text-gray-600">Quick payment</p>
          </Card>
        </motion.div>
      </main>

      {/* Mascot */}
      <Mascot 
        message="Hi! I'm Suvi, your helper. Click on any service to get started!" 
        emotion="happy"
        position="bottom-right"
      />
    </div>
  );
};

export default Home;
