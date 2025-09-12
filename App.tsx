
import React, { useState, useCallback } from 'react';
import { findMathematician } from './services/geminiService';
import type { Mathematician } from './types';
import MathematicianCard from './components/MathematicianCard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorDisplay from './components/ErrorDisplay';
import RateLimitDisplay from './components/RateLimitDisplay';
import { SUGGESTED_PROMPTS, NUM_SUGGESTED_PROMPTS } from './constants';
import Logo from './components/Logo';
import InfoModal from './components/InfoModal';
import InfoIcon from './components/InfoIcon';

// Helper function to get a new random set of prompts
const getNewPrompts = (): string[] => {
  const shuffled = [...SUGGESTED_PROMPTS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, NUM_SUGGESTED_PROMPTS);
};

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [mathematician, setMathematician] = useState<Mathematician | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);
  const [isInfoModalOpen, setInfoModalOpen] = useState<boolean>(false);
  const [currentPrompts, setCurrentPrompts] = useState<string[]>(getNewPrompts());

  const handlePromptClick = (text: string) => {
    setPrompt(text);
  };
  
  const handleSubmit = useCallback(async (event?: React.FormEvent<HTMLFormElement>) => {
    if (event) {
      event.preventDefault();
    }
    if (!prompt.trim()) {
      setError('Please enter a topic or experience.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setRateLimitError(null);
    setMathematician(null);

    try {
      const result = await findMathematician(prompt);
      setMathematician(result);
    } catch (err) {
      console.error(err);
      if (err instanceof Error && err.name === 'RateLimitError') {
        setRateLimitError(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'An unknown error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      handleSubmit(event);
  };

  const handleTryAnother = () => {
    setMathematician(null);
    setError(null);
    setRateLimitError(null);
    setPrompt('');
    setCurrentPrompts(getNewPrompts());
  };


  return (
    <>
      <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-3xl mx-auto">
          <header className="text-center my-8 flex flex-col items-center animate-fade-in relative">
            <button
              onClick={() => setInfoModalOpen(true)}
              className="absolute top-0 right-0 text-gray-500 hover:text-cyan-400 transition-colors duration-200 p-2 rounded-full hover:bg-gray-800/50"
              aria-label="About this app"
            >
              <InfoIcon className="h-6 w-6" />
            </button>
            <Logo className="h-16 w-16 mb-4" />
            <h1 className="text-4xl sm:text-5xl font-bold text-cyan-400 tracking-tight">
              Mate-ematician
            </h1>
            <p className="mt-4 text-lg text-gray-400">
              Discover mathematicians from history related to your interests.
            </p>
            <p className="mt-2 text-lg text-gray-400">
              Share a topic, a feeling, or a personal experience to find your <i className="font-semibold text-cyan-400/90 not-italic">Mate-ematician</i>.
            </p>
          </header>
          
          <main className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-gray-700">
            {!mathematician && !isLoading && !error && !rateLimitError && (
              <>
                <form onSubmit={handleFormSubmit}>
                  <label htmlFor="prompt-input" className="block text-sm font-medium text-gray-300 mb-2">
                    Enter any topic, interest, or experience (e.g., 'stargazing', 'music', 'feeling stuck on a problem')
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="prompt-input"
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g., The beauty of nature"
                      className="flex-grow bg-gray-900 border border-gray-600 rounded-md py-3 px-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3 px-6 rounded-md transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      disabled={isLoading}
                    >
                      Find my Mate-ematician
                    </button>
                  </div>
                </form>
                <div className="mt-6">
                  <p className="text-sm text-gray-400 mb-3">Or try one of these:</p>
                  <div className="flex flex-wrap gap-2">
                    {currentPrompts.map((p) => (
                      <button
                        key={p}
                        onClick={() => handlePromptClick(p)}
                        className="bg-gray-700 hover:bg-gray-600 text-gray-200 text-sm font-medium py-1 px-3 rounded-full transition duration-200"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {isLoading && <LoadingSpinner />}
            {rateLimitError && !isLoading && <RateLimitDisplay message={rateLimitError} onAcknowledge={handleTryAnother} />}
            {error && !isLoading && !rateLimitError && <ErrorDisplay message={error} onRetry={handleSubmit} />}
            
            {mathematician && !isLoading && (
              <div>
                <MathematicianCard mathematician={mathematician} />
                <div className="mt-6 flex justify-center gap-4">
                  <button
                      onClick={handleTryAnother}
                      className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-5 rounded-md transition duration-200"
                    >
                      Search Another
                    </button>
                    {!mathematician.isDirectMatch && (
                      <button
                        onClick={() => handleSubmit()}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2 px-5 rounded-md transition duration-200"
                      >
                        Find another on "{prompt}"
                      </button>
                    )}
                </div>
              </div>
            )}
          </main>
          
          <footer className="text-center mt-8 text-sm text-gray-500">
            <p>Biographical details sourced from the <a href="https://mathshistory.st-andrews.ac.uk/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">MacTutor History of Mathematics Archive</a>.</p>
            <p className="mt-1">Copyright © J. J. O'Connor and E. F. Robertson.</p>
            <p className="mt-1">Powered by Gemini.</p>
          </footer>
        </div>
      </div>
      <InfoModal isOpen={isInfoModalOpen} onClose={() => setInfoModalOpen(false)} />
    </>
  );
};

export default App;
