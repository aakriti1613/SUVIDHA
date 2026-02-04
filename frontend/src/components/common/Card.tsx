import { HTMLAttributes } from 'react';
import { motion } from 'framer-motion';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glass?: boolean;
}

const Card = ({ children, hover = false, glass = false, className = '', ...props }: CardProps) => {
  const baseStyles = 'rounded-xl shadow-lg p-6';
  const hoverStyles = hover ? 'card-hover cursor-pointer' : '';
  const glassStyles = glass ? 'glass' : 'bg-white';

  // Extract HTML div props, excluding animation handlers that conflict with motion
  const {
    onAnimationStart,
    onAnimationEnd,
    onAnimationIteration,
    ...restProps
  } = props;

  if (hover) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`${baseStyles} ${glassStyles} ${hoverStyles} ${className}`}
        {...(restProps as any)}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`${baseStyles} ${glassStyles} ${hoverStyles} ${className}`}
      {...restProps}
    >
      {children}
    </div>
  );
};

export default Card;
