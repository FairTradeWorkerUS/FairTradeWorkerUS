// Action Card Component
// Clean card design with hover effects for home screen

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { motion, AnimatePresence } from 'framer-motion';

interface ActionCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  onPress: () => void;
  buttonText?: string;
  iconColor?: string;
}

export function ActionCard({
  icon: Icon,
  title,
  description,
  onPress,
  buttonText = 'More info',
  iconColor = '#008bf8',
}: ActionCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="relative mb-4"
    >
      <Card
        onClick={onPress}
        className={`
          min-h-[180px] p-6 cursor-pointer transition-all duration-300 relative overflow-visible
          border-2 rounded-[20px]
          ${isHovered
            ? 'border-[#008bf8] shadow-[0_4px_18px_0_rgba(0,0,0,0.25)] dark:shadow-[0_4px_18px_0_rgba(0,0,0,0.5)]'
            : 'border-[#c3c6ce] dark:border-[#444]'
          }
        `}
        style={{ backgroundColor: 'var(--card)' }}
      >
        {/* Icon */}
        <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--card)' }}>
          <Icon className="w-7 h-7" weight="bold" style={{ color: iconColor }} />
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--card-foreground)' }}>
            {title}
          </h3>
          <p className="text-sm leading-5" style={{ color: 'var(--muted-foreground)' }}>
            {description}
          </p>
        </div>

        {/* Button that appears on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="absolute left-1/2 -bottom-5 -translate-x-1/2 z-10"
            >
              <PushableButton
                onClick={onPress}
                color="#008bf8"
                size="sm"
                className="text-white rounded-2xl shadow-md"
              >
                {buttonText}
              </PushableButton>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}
