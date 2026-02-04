import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MascotProps {
  message?: string;
  emotion?: 'happy' | 'thinking' | 'helping' | 'success';
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center';
  showMessage?: boolean;
  onClose?: () => void;
}

const Mascot = ({ 
  message, 
  emotion = 'happy', 
  position = 'bottom-right',
  showMessage = true,
  onClose 
}: MascotProps) => {
  const [isVisible, setIsVisible] = useState(true);

  // Mascot SVG based on emotion
  const getMascotSVG = () => {
    const baseStyle = "w-24 h-24";
    
    switch (emotion) {
      case 'happy':
        return (
          <svg className={baseStyle} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Face */}
            <circle cx="50" cy="50" r="45" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
            {/* Eyes */}
            <circle cx="35" cy="40" r="5" fill="#333"/>
            <circle cx="65" cy="40" r="5" fill="#333"/>
            {/* Smile */}
            <path d="M 30 60 Q 50 75 70 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
            {/* Hair */}
            <path d="M 20 30 Q 30 15 40 25 Q 50 10 60 25 Q 70 15 80 30" stroke="#8B4513" strokeWidth="4" fill="none" strokeLinecap="round"/>
          </svg>
        );
      case 'thinking':
        return (
          <svg className={baseStyle} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
            <circle cx="35" cy="40" r="5" fill="#333"/>
            <circle cx="65" cy="40" r="5" fill="#333"/>
            <path d="M 35 60 Q 50 70 65 60" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round"/>
            <circle cx="75" cy="25" r="8" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
            <circle cx="75" cy="25" r="3" fill="#333"/>
          </svg>
        );
      case 'helping':
        return (
          <svg className={baseStyle} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill="#4CAF50" stroke="#2E7D32" strokeWidth="2"/>
            <circle cx="35" cy="40" r="5" fill="#333"/>
            <circle cx="65" cy="40" r="5" fill="#333"/>
            <path d="M 30 60 Q 50 75 70 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
            <path d="M 50 50 L 50 30" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
            <path d="M 50 30 L 45 35 M 50 30 L 55 35" stroke="#333" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        );
      case 'success':
        return (
          <svg className={baseStyle} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill="#4CAF50" stroke="#2E7D32" strokeWidth="2"/>
            <circle cx="35" cy="40" r="5" fill="#333"/>
            <circle cx="65" cy="40" r="5" fill="#333"/>
            <path d="M 30 60 Q 50 75 70 60" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round"/>
            <path d="M 40 50 L 48 58 L 60 45" stroke="#2E7D32" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        );
      default:
        return null;
    }
  };

  const positionClasses = {
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'center': 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2',
  };

  if (!isVisible) return null;

  return (
    <div className={`fixed ${positionClasses[position]} z-50`}>
      <AnimatePresence>
        {showMessage && message && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="mb-4 bg-white rounded-2xl shadow-2xl p-4 max-w-xs border-2 border-primary"
          >
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-800">{message}</p>
              </div>
              {onClose && (
                <button
                  onClick={() => {
                    setIsVisible(false);
                    onClose?.();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
            {/* Speech bubble tail */}
            <div className="absolute -bottom-2 right-8 w-4 h-4 bg-white border-r-2 border-b-2 border-primary transform rotate-45"></div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.div
        animate={{ 
          y: [0, -10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="cursor-pointer"
        onClick={() => setIsVisible(!isVisible)}
      >
        {getMascotSVG()}
      </motion.div>
      
      {/* Name badge */}
      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-primary text-white px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap">
        Suvi
      </div>
    </div>
  );
};

export default Mascot;
