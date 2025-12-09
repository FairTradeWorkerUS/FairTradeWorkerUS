// Mobile Theme Toggle Component
// React Native version with smooth animations

import React from 'react';
import { TouchableOpacity, View, Text, useColorScheme } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withTiming,
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import { Sun, Moon } from 'lucide-react-native';

interface ThemeToggleProps {
  variant?: 'default' | 'compact' | 'minimal';
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ThemeToggle({ 
  variant = 'default', 
  showLabel = false,
  size = 'md'
}: ThemeToggleProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Shared values for animation
  const togglePosition = useSharedValue(isDark ? 1 : 0);
  const iconRotation = useSharedValue(isDark ? 0 : 180);

  const handleToggle = () => {
    // This would need to be connected to your theme provider
    // For now, we'll just animate
    togglePosition.value = withSpring(isDark ? 0 : 1, {
      damping: 15,
      stiffness: 150,
    });
    iconRotation.value = withTiming(isDark ? 180 : 0, { duration: 200 });
  };

  const sizeMap = {
    sm: { width: 40, height: 20, knob: 16, icon: 12 },
    md: { width: 48, height: 24, knob: 20, icon: 14 },
    lg: { width: 56, height: 28, knob: 24, icon: 16 },
  };

  const dimensions = sizeMap[size];

  // Animated styles
  const knobStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      togglePosition.value,
      [0, 1],
      [2, dimensions.width - dimensions.knob - 2],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateX }],
    };
  });

  const iconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${iconRotation.value}deg` }],
      opacity: togglePosition.value,
    };
  });

  const sunIconStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${180 - iconRotation.value}deg` }],
      opacity: 1 - togglePosition.value,
    };
  });

  // Compact variant
  if (variant === 'compact') {
    return (
      <TouchableOpacity
        onPress={handleToggle}
        activeOpacity={0.7}
        className={`rounded-full ${
          isDark ? 'bg-amber-500/20' : 'bg-blue-500/20'
        }`}
        style={{
          width: dimensions.width,
          height: dimensions.width,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {isDark ? (
          <Sun size={dimensions.icon} color="#fbbf24" />
        ) : (
          <Moon size={dimensions.icon} color="#2563eb" />
        )}
      </TouchableOpacity>
    );
  }

  // Minimal variant
  if (variant === 'minimal') {
    return (
      <TouchableOpacity
        onPress={handleToggle}
        activeOpacity={0.7}
        className="rounded-lg p-2"
      >
        {isDark ? (
          <Sun size={16} color="#fbbf24" />
        ) : (
          <Moon size={16} color="#2563eb" />
        )}
      </TouchableOpacity>
    );
  }

  // Default variant - toggle switch
  return (
    <TouchableOpacity
      onPress={handleToggle}
      activeOpacity={0.8}
      className={`flex-row items-center gap-2 px-3 py-2 rounded-xl ${
        isDark
          ? 'bg-amber-500/20 border border-amber-500/30'
          : 'bg-blue-500/20 border border-blue-500/30'
      }`}
    >
      {/* Toggle Switch */}
      <View
        className={`rounded-full ${
          isDark ? 'bg-amber-500/30' : 'bg-blue-500/30'
        }`}
        style={{
          width: dimensions.width,
          height: dimensions.height,
          position: 'relative',
        }}
      >
        <Animated.View
          className="absolute top-0.5 bg-white rounded-full shadow-lg items-center justify-center"
          style={[
            {
              width: dimensions.knob,
              height: dimensions.knob,
            },
            knobStyle,
          ]}
        >
          <View className="absolute inset-0 items-center justify-center">
            {/* Moon Icon */}
            <Animated.View style={iconStyle} className="absolute">
              <Moon size={dimensions.icon - 4} color="#2563eb" fill="#2563eb" />
            </Animated.View>
            {/* Sun Icon */}
            <Animated.View style={sunIconStyle} className="absolute">
              <Sun size={dimensions.icon - 4} color="#fbbf24" fill="#fbbf24" />
            </Animated.View>
          </View>
        </Animated.View>
      </View>

      {/* Label */}
      {showLabel && (
        <Text
          className={`text-sm font-semibold ${
            isDark ? 'text-amber-100' : 'text-blue-900'
          }`}
        >
          {isDark ? 'Dark' : 'Light'}
        </Text>
      )}
    </TouchableOpacity>
  );
}

