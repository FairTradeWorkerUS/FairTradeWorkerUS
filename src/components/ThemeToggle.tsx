// Unified Theme Toggle Component
// Uses the centralized theme provider for consistency

import { Sun, Moon } from '@phosphor-icons/react'
import { PushableButton } from '@/components/PushableButton'
import { useTheme } from '@/lib/theme/theme-provider'

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme()

  return (
    <PushableButton
      onClick={toggleTheme}
      size="md"
      color="#f3f4f6"
      className="relative"
      aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="w-7 h-7 text-amber-400" weight="fill" />
      ) : (
        <Moon className="w-7 h-7 text-primary" weight="fill" />
      )}
    </PushableButton>
  )
}
