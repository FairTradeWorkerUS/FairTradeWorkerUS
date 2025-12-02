// 3D Pushable Button Component
// Animated button with depth effect

import { useState, forwardRef } from 'react';
import { motion } from 'framer-motion';

interface PushableButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  color?: string;
  textColor?: string;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit';
}

export const PushableButton = forwardRef<HTMLButtonElement, PushableButtonProps>(({
  children,
  color = '#008bf8',
  textColor,
  fullWidth = false,
  disabled = false,
  className = '',
  size = 'md',
  type = 'button',
  ...props
}, ref) => {
  const [isPressed, setIsPressed] = useState(false);

  // Generate darker shades for edge and shadow
  const adjustBrightness = (hexColor: string, amount: number): string => {
    const hex = hexColor.replace('#', '');
    const num = parseInt(hex, 16);

    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00ff) + amount;
    let b = (num & 0x0000ff) + amount;

    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  };

  const edgeColor = adjustBrightness(color, -20);
  const shadowColor = adjustBrightness(color, -40);

  // Size-based padding and font size
  const sizeStyles = {
    sm: { padding: '10px 20px', fontSize: '0.85rem' },
    md: { padding: '16px 32px', fontSize: '1rem' },
    lg: { padding: '20px 48px', fontSize: '1.15rem' },
  };

  const currentSizeStyle = sizeStyles[size];

  return (
    <button
      ref={ref}
      type={type}
      onClick={disabled ? undefined : props.onClick}
      onMouseDown={() => !disabled && setIsPressed(true)}
      onMouseUp={() => !disabled && setIsPressed(false)}
      onMouseLeave={() => !disabled && setIsPressed(false)}
      disabled={disabled}
      className={`
        relative
        ${fullWidth ? 'w-full' : 'inline-block'}
        ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      style={{ background: 'transparent', border: 'none', padding: 0 }}
      {...props}
    >
      {/* Shadow */}
      <motion.div
        className="absolute inset-0 rounded-lg opacity-30"
        style={{ backgroundColor: shadowColor }}
        animate={{
          y: disabled ? 2 : (isPressed ? 1 : 2),
        }}
        transition={{ duration: isPressed ? 0.1 : 0.3, ease: [0.4, 0, 0.2, 1] }}
      />

      {/* Edge */}
      <div
        className="absolute inset-0 rounded-lg"
        style={{ backgroundColor: edgeColor }}
      />

      {/* Front */}
      <motion.div
        className="relative rounded-lg flex items-center justify-center"
        style={{ 
          backgroundColor: color,
          padding: className?.includes('!p-0') ? '0' : currentSizeStyle.padding,
        }}
        animate={{
          y: disabled ? -4 : (isPressed ? -2 : -4),
        }}
        transition={{ duration: isPressed ? 0.1 : 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {typeof children === 'string' ? (
          <span 
            className="font-semibold uppercase tracking-wider"
            style={{ 
              fontSize: currentSizeStyle.fontSize,
              color: textColor || '#ffffff'
            }}
          >
            {children}
          </span>
        ) : (
          <div className="flex items-center justify-center w-full h-full" style={{ color: textColor || 'inherit' }}>
            {children}
          </div>
        )}
      </motion.div>
    </button>
  );
});

PushableButton.displayName = 'PushableButton';
