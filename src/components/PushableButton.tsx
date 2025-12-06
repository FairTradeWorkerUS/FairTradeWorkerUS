// 3D Pushable Button Component
// Animated button with depth effect

import { useState, useEffect, forwardRef } from 'react';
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
  const [isDark, setIsDark] = useState(false);

  // Dark mode detection
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    return () => observer.disconnect();
  }, []);

  // Get computed color value if CSS variable
  const getComputedColor = (colorValue: string): string => {
    if (colorValue.startsWith('var(')) {
      // Extract CSS variable name
      const varName = colorValue.match(/var\(([^)]+)\)/)?.[1];
      if (varName && typeof window !== 'undefined') {
        const computed = getComputedStyle(document.documentElement).getPropertyValue(varName.trim());
        return computed.trim() || colorValue;
      }
      return colorValue;
    }
    return colorValue;
  };

  const computedColor = getComputedColor(color);

  // Generate darker shades for edge and shadow
  const adjustBrightness = (hexColor: string, amount: number): string => {
    // Handle CSS variables - use a default darkening approach
    if (hexColor.startsWith('var(') || hexColor.startsWith('rgb')) {
      // For CSS variables or rgb, use a semi-transparent overlay approach
      return hexColor;
    }
    
    const hex = hexColor.replace('#', '');
    const num = parseInt(hex, 16);

    if (isNaN(num)) return hexColor;

    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0x00ff) + amount;
    let b = (num & 0x0000ff) + amount;

    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));

    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  };

  const edgeColor = adjustBrightness(computedColor, -20);
  const shadowColor = adjustBrightness(computedColor, -40);

  // Determine text color: use provided textColor, or auto-detect based on dark mode and button color
  // For light backgrounds (#f3f4f6, white, etc.), use black in light mode, white in dark mode
  // For colored backgrounds (blue, etc.), use white text
  const getTextColor = (): string => {
    if (textColor) return textColor;
    
    // Handle CSS variables
    if (color.startsWith('var(')) {
      // For CSS variables, use the textColor prop or default based on dark mode
      return isDark ? '#ffffff' : '#000000';
    }
    
    // If button is a light gray/white color, use dark mode-aware text
    const isLightBackground = color === '#f3f4f6' || color === '#ffffff' || color === '#fff' || color.toLowerCase() === 'white';
    
    if (isLightBackground) {
      return isDark ? '#ffffff' : '#000000';
    }
    
    // For colored buttons, default to white text
    return '#ffffff';
  };

  const finalTextColor = getTextColor();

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
        style={{ 
          backgroundColor: shadowColor.startsWith('var(') ? 'rgba(0, 0, 0, 0.2)' : shadowColor 
        }}
        animate={{
          y: disabled ? 2 : (isPressed ? 1 : 2),
        }}
        transition={{ duration: isPressed ? 0.1 : 0.3, ease: [0.4, 0, 0.2, 1] }}
      />

      {/* Edge */}
      <div
        className="absolute inset-0 rounded-lg"
        style={{ 
          backgroundColor: edgeColor.startsWith('var(') ? 'rgba(0, 0, 0, 0.1)' : edgeColor 
        }}
      />

      {/* Front */}
      <motion.div
        className="relative rounded-lg flex items-center justify-center"
        style={{ 
          backgroundColor: computedColor,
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
              color: finalTextColor
            }}
          >
            {children}
          </span>
        ) : (
          <div className="flex items-center justify-center w-full h-full" style={{ color: finalTextColor }}>
            {children}
          </div>
        )}
      </motion.div>
    </button>
  );
});

PushableButton.displayName = 'PushableButton';
