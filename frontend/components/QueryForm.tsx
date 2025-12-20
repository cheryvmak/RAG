'use client';

import { useState, useEffect } from 'react';

export default function QueryForm() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [displayedAnswer, setDisplayedAnswer] = useState(''); // For typing animation
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAnswer('');
    setDisplayedAnswer(''); // Clear previous animated text
    try {
      const res = await fetch('http://127.0.0.1:8000/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      setAnswer(data.answer); // Full answer for typing animation
    } catch (error) {
      setAnswer('Error querying portfolio.');
    } finally {
      setLoading(false);
    }
  };

  // Typing effect
  useEffect(() => {
    if (!answer) return;

    setDisplayedAnswer(''); // reset
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedAnswer((prev) => prev + answer.charAt(index));
      index++;
      if (index >= answer.length) clearInterval(interval);
    }, 20); // 20ms per character (adjust for speed)
    
    return () => clearInterval(interval);
  }, [answer]);

  return (
    <div className="w-full max-w-lg mx-auto bg-white dark:bg-gray-900 shadow-xl rounded-xl p-8 mt-8">
      <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white mb-6 text-center">
        Personal Portfolio Query
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about your portfolio..."
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Querying...' : 'Ask'}
        </button>
      </form>

      {displayedAnswer && (
        <div className="mt-6 p-5 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl shadow-lg animate-fadeIn">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">Answer:</h3>
          <p className="text-gray-800 dark:text-gray-100 whitespace-pre-line">
            {displayedAnswer}
            <span className="inline-block w-1 h-6 bg-gray-800 dark:bg-gray-100 ml-1 animate-blink"></span>
          </p>
        </div>
      )}

      {/* Tailwind animation for blinking cursor */}
      <style jsx>{`
        @keyframes blink {
          0%, 50%, 100% { opacity: 1; }
          25%, 75% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 1s step-start infinite;
        }
      `}</style>
    </div>
  );
}
