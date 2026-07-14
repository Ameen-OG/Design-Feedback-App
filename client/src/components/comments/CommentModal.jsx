import React, { useState, useEffect, useRef } from 'react';
import { FiX, FiMessageSquare, FiCpu, FiCheckCircle } from 'react-icons/fi';
import { btnPrimary, btnSecondary, spinner } from '../../utils/classes';

const CommentModal = ({ onClose, onSubmit, loading }) => {
  const [comment, setComment] = useState('');
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef(null);
  const maxLength = 500;

  useEffect(() => {
    if (textareaRef.current) {
      setTimeout(() => textareaRef.current.focus(), 100);
    }
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    if (value.length <= maxLength) {
      setComment(value);
      setCharCount(value.length);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      onSubmit(comment.trim());
    }
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit(e);
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex animate-[fadeIn_0.2s_ease] items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        // Changed to rounded-xl and tightened padding for a professional feel
        className="flex w-full max-w-[500px] animate-slide-up-modal flex-col rounded-xl bg-white shadow-xl max-md:m-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <FiMessageSquare className="text-gray-400" size={18} />
            <h3 className="text-base font-semibold text-gray-900">Add Feedback</h3>
          </div>
          <button
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-none bg-transparent text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-900"
            onClick={onClose}
          >
            <FiX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-6 py-5">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                What should be changed here?
              </label>
              <span className="text-xs text-gray-400 max-md:hidden">
                <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-[10px] text-gray-500">⌘</kbd> + <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-[10px] text-gray-500">Enter</kbd> to submit
              </span>
            </div>
            
            <div className="relative">
              <textarea
                ref={textareaRef}
                // Sharpened the focus state
                className="min-h-[120px] w-full resize-y rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-sm leading-relaxed text-gray-900 transition-all focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                value={comment}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="E.g., Increase the padding on this button to 16px..."
                rows={4}
                maxLength={maxLength}
                disabled={loading}
              />
              
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-500">
                  <FiCpu size={14} />
                  <span>AI analysis enabled</span>
                </div>
                <div className="text-xs text-gray-400">
                  <span className={charCount > maxLength * 0.8 ? 'text-amber-500' : ''}>
                    {charCount}
                  </span>
                  <span>/{maxLength}</span>
                </div>
              </div>
            </div>

            {/* Streamlined hints into a subtle list */}
            <div className="mt-5 rounded-lg border border-gray-100 bg-gray-50 p-3">
              <ul className="m-0 flex flex-col gap-2 pl-0 text-xs text-gray-600">
                <li className="flex items-center gap-2">
                  <FiCheckCircle className="text-emerald-500" size={14} />
                  Be specific about spacing, colors, or copy
                </li>
                <li className="flex items-center gap-2">
                  <FiCheckCircle className="text-emerald-500" size={14} />
                  Mention design elements by their correct names
                </li>
              </ul>
            </div>
          </div>

          <div className="flex shrink-0 justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4 rounded-b-xl">
            <button 
              type="button" 
              className={`${btnSecondary} px-4 py-2 text-sm max-md:flex-1`}
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className={`${btnPrimary} relative px-4 py-2 text-sm max-md:flex-1`}
              disabled={!comment.trim() || loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className={spinner}></span>
                  Analyzing...
                </span>
              ) : (
                'Add Comment'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CommentModal;