import React from 'react';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mate-ematician Logo"
    >
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'rgb(34, 211, 238)', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: 'rgb(8, 145, 178)', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <path
        d="M20 80 L50 20 L80 80 L65 80 L50 50 L35 80 Z"
        fill="url(#grad1)"
      />
      <path
        d="M28 70 L50 30 L72 70"
        fill="none"
        stroke="rgba(107, 114, 128, 0.5)"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default Logo;
