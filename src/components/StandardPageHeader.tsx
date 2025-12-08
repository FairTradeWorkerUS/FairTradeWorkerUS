import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface StandardPageHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * Standardized page header component matching Territories page styling
 * Size: text-2xl sm:text-3xl font-bold mb-2 for title
 * Description: text-sm sm:text-base text-muted-foreground
 */
export function StandardPageHeader({ 
  title, 
  description, 
  icon, 
  children,
  className = ''
}: StandardPageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 ${className}`}
    >
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          {icon && <div className="flex-shrink-0">{icon}</div>}
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">{title}</h1>
        </div>
        {description && (
          <p className="text-sm sm:text-base text-muted-foreground">{description}</p>
        )}
      </div>
      {children && (
        <div className="flex items-center justify-end gap-4">
          {children}
        </div>
      )}
    </motion.div>
  );
}
