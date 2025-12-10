// 3D Pushable Button Component
// Animated button with depth effect

import React, { useState, useEffect, forwardRef } from 'react';
import { useTheme } from '@/lib/theme/theme-provider';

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
  color,
  textColor,
  fullWidth = false,
  disabled = false,
  className = '',
  size = 'md',
  type = 'button',
  ...props
}, ref) => {
  const [isPressed, setIsPressed] = useState(false);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  
  // Default to white in light mode, black in dark mode
  const defaultColor = color || (isDark ? '#000000' : '#ffffff');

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

  const computedColor = getComputedColor(defaultColor);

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

  // Determine text color: use provided textColor, or auto-detect based on button color
  // White buttons use black text, black buttons use white text
  const getTextColor = (): string => {
    if (textColor) return textColor;
    
    // Handle CSS variables
    if (defaultColor.startsWith('var(')) {
      // For CSS variables, use the textColor prop or default based on dark mode
      return isDark ? '#ffffff' : '#000000';
    }
    
    // White buttons use black text
    const isWhite = defaultColor === '#ffffff' || defaultColor === '#fff' || defaultColor.toLowerCase() === 'white';
    if (isWhite) {
      return '#000000';
    }
    
    // Black buttons use white text
    const isBlack = defaultColor === '#000000' || defaultColor === '#000' || defaultColor.toLowerCase() === 'black';
    if (isBlack) {
      return '#ffffff';
    }
    
    // For other colored buttons, try to determine contrast
    // Light colors use black text, dark colors use white text
    const hex = defaultColor.replace('#', '');
    const num = parseInt(hex, 16);
    if (!isNaN(num)) {
      const r = (num >> 16);
      const g = ((num >> 8) & 0x00ff);
      const b = (num & 0x0000ff);
      // Calculate luminance
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance > 0.5 ? '#000000' : '#ffffff';
    }
    
    // Default based on theme
    return isDark ? '#ffffff' : '#000000';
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
      <div
        className="absolute inset-0 rounded-lg opacity-30"
        style={{ 
          backgroundColor: shadowColor.startsWith('var(') ? 'rgba(0, 0, 0, 0.2)' : shadowColor,
          transform: disabled ? 'translateY(2px)' : (isPressed ? 'translateY(1px)' : 'translateY(2px)'),
          transition: 'transform 0.1s ease'
        }}
      />

      {/* Edge */}
      <div
        className="absolute inset-0 rounded-lg"
        style={{ 
          backgroundColor: edgeColor.startsWith('var(') ? 'rgba(0, 0, 0, 0.1)' : edgeColor 
        }}
      />

      {/* Front */}
      <div
        className="relative rounded-lg flex items-center justify-center"
        style={{ 
          backgroundColor: computedColor,
          padding: className?.includes('!p-0') ? '0' : currentSizeStyle.padding,
          transform: disabled ? 'translateY(-4px)' : (isPressed ? 'translateY(-2px)' : 'translateY(-4px)'),
          transition: 'transform 0.1s ease'
        }}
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
          <div 
            className="flex items-center justify-center w-full h-full" 
            style={{ color: finalTextColor }}
          >
            {React.Children.map(children, (child) => {
              if (React.isValidElement(child)) {
                // Clone child and override text color styles to ensure readability
                const childProps = child.props as { style?: React.CSSProperties; className?: string };
                return React.cloneElement(child as React.ReactElement<any>, {
                  style: {
                    ...(childProps?.style || {}),
                    color: finalTextColor,
                  },
                  className: childProps?.className?.replace(/text-(gray|black|white)-\d+/g, '') || childProps?.className,
                });
              }
              return child;
            })}
          </div>
        )}
      </div>
    </button>
  );
});

PushableButton.displayName = 'PushableButton';
