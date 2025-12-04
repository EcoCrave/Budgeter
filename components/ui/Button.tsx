
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:pointer-events-none hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-lg';

  const variantStyles = {
    // Added relative, overflow-hidden, and the 'after' pseudo-element classes for the shine effect
    primary: 'relative overflow-hidden bg-primary-gradient hover:bg-primary-gradient-hover text-white shadow-glow border border-white/10 after:absolute after:top-0 after:-left-full after:h-full after:w-full after:bg-gradient-to-r after:from-transparent after:via-white/30 after:to-transparent after:transition-all after:duration-500 after:ease-in-out hover:after:left-full',
    secondary: 'bg-surface hover:bg-surface-hover text-text-primary border border-border backdrop-blur-sm',
    danger: 'bg-red-500/80 hover:bg-red-600/90 text-white border border-red-500/20 shadow-red-500/20',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const classes = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};
