// Redesigned Unified Theme Toggle Component
// Modern, animated toggle with smooth transitions

import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon } from '@phosphor-icons/react'
import { useTheme } from '@/lib/theme/theme-provider'

interface ThemeToggleProps {
  variant?: 'default' | 'compact' | 'minimal'
  showLabel?: boolean
  className?: string
}

export function ThemeToggle({ variant = 'default', showLabel = false, className = '' }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  // Compact variant - smaller, icon only
  if (variant === 'compact') {
    return (
      <motion.button
        onClick={toggleTheme}
        className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
          isDark 
            ? 'bg-amber-500/20 hover:bg-amber-500/30' 
            : 'bg-blue-500/20 hover:bg-blue-500/30'
        } ${className}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.div
              key="sun"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Sun className="w-5 h-5 text-amber-400" weight="fill" />
            </motion.div>
          ) : (
            <motion.div
              key="moon"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Moon className="w-5 h-5 text-blue-600" weight="fill" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    )
  }

  // Minimal variant - very subtle
  if (variant === 'minimal') {
    return (
      <button
        onClick={toggleTheme}
        className={`relative flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
          isDark 
            ? 'text-amber-400 hover:bg-amber-500/10' 
            : 'text-blue-600 hover:bg-blue-500/10'
        } ${className}`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        {isDark ? (
          <Sun className="w-4 h-4" weight="fill" />
        ) : (
          <Moon className="w-4 h-4" weight="fill" />
        )}
      </button>
    )
  }

  // Default variant - toggle switch style
  return (
    <motion.button
      onClick={toggleTheme}
      className={`relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
        isDark
          ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30'
          : 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30'
      } hover:shadow-lg ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {/* Toggle Switch Background */}
      <div className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
        isDark ? 'bg-amber-500/30' : 'bg-blue-500/30'
      }`}>
        {/* Toggle Switch Knob */}
        <motion.div
          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-lg flex items-center justify-center"
          animate={{
            x: isDark ? 24 : 0,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.div
                key="sun"
                initial={{ rotate: -90, opacity: 0, scale: 0 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Sun className="w-3 h-3 text-amber-500" weight="fill" />
              </motion.div>
            ) : (
              <motion.div
                key="moon"
                initial={{ rotate: 90, opacity: 0, scale: 0 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: -90, opacity: 0, scale: 0 }}
                transition={{ duration: 0.15 }}
              >
                <Moon className="w-3 h-3 text-blue-600" weight="fill" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Label (optional) */}
      {showLabel && (
        <motion.span
          className={`text-sm font-medium transition-colors ${
            isDark ? 'text-amber-100' : 'text-blue-900'
          }`}
          key={isDark ? 'dark' : 'light'}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
        >
          {isDark ? 'Dark' : 'Light'}
        </motion.span>
      )}
    </motion.button>
  )
}
