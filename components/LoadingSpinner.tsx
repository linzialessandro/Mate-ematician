import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
        <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-lg text-gray-300">Consulting the archives...</p>
        <p className="text-sm text-gray-500">Finding your Mate-ematician...</p>
    </div>
  );
};

export default LoadingSpinner;