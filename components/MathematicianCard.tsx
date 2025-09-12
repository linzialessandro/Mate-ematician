
import React from 'react';
import type { Mathematician } from '../types';
import Logo from './Logo';

interface MathematicianCardProps {
  mathematician: Mathematician;
}

const MathematicianCard: React.FC<MathematicianCardProps> = ({ mathematician }) => {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden animate-fade-in relative p-6 sm:p-8">
      <Logo className="absolute top-4 right-4 h-8 w-8 text-gray-600" />
      <div className="flex flex-col justify-between h-full">
        <div>
          <h2 className="text-3xl font-bold text-white">
            {mathematician.name}
          </h2>
          <p className="mt-4 text-gray-300 leading-relaxed">
            {mathematician.overview}
          </p>
        </div>
        <div className="mt-6">
          {mathematician.biographyUrl && (
            <a
              href={mathematician.biographyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
            >
              Read Full Biography
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default MathematicianCard;
