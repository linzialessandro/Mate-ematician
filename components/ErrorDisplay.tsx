
import React from 'react';

interface ErrorDisplayProps {
  message: string;
  onRetry: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, onRetry }) => {
  return (
    <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative text-center" role="alert">
        <strong className="font-bold block">An Error Occurred</strong>
        <span className="block sm:inline">{message}</span>
        <div className="mt-4">
            <button
                onClick={onRetry}
                className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-5 rounded-md transition duration-200"
            >
                Try Again
            </button>
        </div>
    </div>
  );
};

export default ErrorDisplay;
