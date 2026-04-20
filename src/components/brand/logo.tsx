import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className, size = 40 }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg 
        viewBox="0 0 200 240" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
      >
        {/* Shield/House Base with slightly rounded corners feeling */}
        <path 
          d="M100 0L30 40V140C30 180 100 230 100 230C100 230 170 180 170 140V40L100 0Z" 
          fill="#1D70B8" 
        />
        
        {/* Stylized Heart Cutout (Paz e Bem) */}
        <path 
          d="M100 160C100 160 145 115 145 80C145 60 130 45 115 45C104 45 100 55 100 55C100 55 96 45 85 45C70 45 55 60 55 80C55 115 100 160 100 160Z" 
          fill="white"
        />
        
        {/* Subtle Inner Glow or Accent or Shadow */}
        <path 
          opacity="0.1" 
          d="M100 0L30 40V45L100 5L170 45V40L100 0Z" 
          fill="white" 
        />
      </svg>
    </div>
  );
};
