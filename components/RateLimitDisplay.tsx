import React from 'react';

interface RateLimitDisplayProps {
  message: string;
  onAcknowledge: () => void;
}

const RateLimitDisplay: React.FC<RateLimitDisplayProps> = ({ message, onAcknowledge }) => {
  return (
    <div className="bg-gray-800 border border-cyan-700 text-cyan-200 px-4 py-4 rounded-lg relative text-center animate-fade-in" role="alert">
      <div className="flex justify-center mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <strong className="font-bold block text-lg">A Moment of Contemplation</strong>
      <span className="block sm:inline mt-1 text-gray-300">{message}</span>
      <div className="mt-4">
          <button
              onClick={onAcknowledge}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2 px-5 rounded-md transition duration-200"
          >
              I'll Wait
          </button>
      </div>
    </div>
  );
};

export default RateLimitDisplay;
