import React, { useState, useEffect } from 'react';
import { FiCpu, FiChevronDown, FiChevronUp, FiRefreshCw } from 'react-icons/fi';

const AISuggestion = ({ suggestion, onRegenerate, loading }) => {
  const [expanded, setExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (suggestion) {
      setExpanded(true);
    }
  }, [suggestion]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(suggestion);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatSuggestion = (text) => {
    if (!text) return [];
    
    const lines = text.split('\n').filter(line => line.trim());
    
    return lines.map((line, index) => {
      if (/^\d+\./.test(line.trim())) {
        return <li key={index} className="ml-6 py-[0.15rem]">{line.trim()}</li>;
      }
      if (/^[•\-*]/.test(line.trim())) {
        return <li key={index} className="ml-6 py-[0.15rem]">{line.trim()}</li>;
      }
      if (line.includes('**') || line.includes(':')) {
        return <h5 key={index} className="mb-1 mt-2 text-[0.95rem] font-semibold text-gray-900">{line}</h5>;
      }
      return <p key={index} className="my-[0.1rem]">{line}</p>;
    });
  };

  const suggestionLines = formatSuggestion(suggestion);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-[#f0f4ff] to-[#f5f0ff] transition-all duration-300 ${
        expanded ? 'shadow-[0_2px_8px_rgba(102,126,234,0.1)]' : ''
      }`}
    >
      <div
        className="flex cursor-pointer select-none items-center justify-between px-4 py-3 transition-colors duration-300 hover:bg-primary/5 max-md:flex-wrap max-md:gap-2"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex flex-wrap items-center gap-2 font-semibold text-primary">
          <FiCpu className="text-xl" />
          <span>AI Suggestion</span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.6rem] font-medium uppercase tracking-wide max-md:text-[0.55rem]">
            Powered by Gemini
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onRegenerate && (
            <button 
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-none bg-transparent p-1 text-gray-400 transition-all duration-300 hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
              onClick={(e) => {
                e.stopPropagation();
                onRegenerate();
              }}
              disabled={loading}
              title="Regenerate AI suggestion"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} />
            </button>
          )}
          <button className="cursor-pointer border-none bg-transparent p-1 text-gray-400 transition-colors duration-300 hover:text-gray-700">
            {expanded ? <FiChevronUp /> : <FiChevronDown />}
          </button>
        </div>
      </div>
      
      {expanded && (
        <div className="animate-slide-down px-4 pb-4">
          <div className="rounded-lg border-l-[3px] border-primary bg-white p-4 text-[0.95rem] leading-relaxed text-gray-800">
            {suggestionLines.length > 0 ? (
              <div className="flex flex-col gap-1">
                {suggestionLines}
              </div>
            ) : (
              <p className="italic text-gray-500">No suggestion available</p>
            )}
          </div>
          
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-100 pt-3 max-md:flex-col max-md:items-stretch">
            {suggestion && (
              <button 
                className="cursor-pointer rounded-md border border-gray-300 bg-transparent px-3 py-1 text-[0.8rem] font-medium text-gray-600 transition-all duration-300 hover:border-primary hover:bg-primary hover:text-white max-md:text-center"
                onClick={handleCopy}
                title="Copy suggestion"
              >
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
            )}
            <div className="flex items-center gap-2 text-[0.75rem] text-gray-400 max-md:justify-center max-md:text-[0.7rem]">
              <span>💡 AI-generated suggestion - review before implementing</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AISuggestion;
