import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "font-bold rounded-xl py-3 px-6 transition-all duration-150 active:scale-95 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-primary text-white shadow-soft border-2 border-primary hover:brightness-105 active:shadow-none active:translate-y-1",
    secondary: "bg-secondary text-white shadow-soft border-2 border-secondary hover:brightness-105 active:shadow-none active:translate-y-1",
    outline: "bg-white text-primary border-2 border-primary shadow-soft active:shadow-none active:translate-y-1",
    ghost: "bg-transparent text-ink hover:bg-black/5 shadow-none border-2 border-transparent"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};