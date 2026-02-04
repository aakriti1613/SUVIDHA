import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import LanguageSelector from './LanguageSelector';
import Button from './Button';

const Header = () => {
  const { t } = useTranslation();
  const { logout, user } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', label: t('common.home') },
    { path: '/bills', label: t('common.bills') },
    { path: '/complaints', label: t('common.complaints') },
    { path: '/status', label: t('common.status') },
    { path: '/documents', label: 'Documents' },
  ];

  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-2xl font-bold text-primary">
              SUVIDHA
            </Link>
            <nav className="hidden md:flex gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'text-primary bg-primary/10'
                      : 'text-gray-600 hover:text-primary hover:bg-gray-100'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <span className="text-sm text-gray-600 hidden sm:block">
                {user.phoneNumber}
              </span>
            )}
            <LanguageSelector />
            <Button variant="outline" size="sm" onClick={logout}>
              {t('common.logout')}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;



