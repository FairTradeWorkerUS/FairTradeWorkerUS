import { ReactNode } from 'react';

interface AnimatedCardProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

// Simplified wrapper - minimal opacity transition via CSS only
export function AnimatedCard({ children, delay = 0, className = '' }: AnimatedCardProps) {
  return (
    <div className={`fade-in ${className}`} style={{ animationDelay: `${delay * 50}ms` }}>
      {children}
    </div>
  );
}

interface FadeInWhenVisibleProps {
  children: ReactNode;
  delay?: number;
}

export function FadeInWhenVisible({ children, delay = 0 }: FadeInWhenVisibleProps) {
  return (
    <div className="fade-in" style={{ animationDelay: `${delay * 50}ms` }}>
      {children}
    </div>
  );
}

interface ScaleInProps {
  children: ReactNode;
  delay?: number;
}

export function ScaleIn({ children, delay = 0 }: ScaleInProps) {
  return (
    <div className="fade-in" style={{ animationDelay: `${delay * 50}ms` }}>
      {children}
    </div>
  );
}

interface SlideInProps {
  children: ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
  distance?: number;
}

export function SlideIn({ 
  children, 
  className = '', 
  direction = 'up', 
  delay = 0,
  distance = 2 
}: SlideInProps) {
  return (
    <div className={`fade-in ${className}`} style={{ animationDelay: `${delay * 50}ms` }}>
      {children}
    </div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = '' }: StaggerItemProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

// Success pulse animation
interface SuccessPulseProps {
  children: ReactNode;
  className?: string;
}

export function SuccessPulse({ children, className = '' }: SuccessPulseProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

// Page transition wrapper
interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className = '' }: PageTransitionProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

// Modal/Dialog animation wrapper
interface ModalAnimationProps {
  children: ReactNode;
  className?: string;
}

export function ModalAnimation({ children, className = '' }: ModalAnimationProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}
