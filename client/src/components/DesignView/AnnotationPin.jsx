import React, { useState } from 'react';

const AnnotationPin = ({ 
  annotation, 
  index, 
  isActive, 
  onClick, 
  onDelete 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      // Added class 'annotation-pin' to target easily for click propagation rules
      className="annotation-pin absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none"
      style={{
        left: `${annotation.x}%`,
        top: `${annotation.y}%`
      }}
      onClick={(e) => {
        e.stopPropagation(); // Shield canvas click handler from triggering simultaneously
        onClick();
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* The Pin Body */}
      <div
        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white shadow-md transition-all duration-150 ${
          isActive 
            ? 'bg-gray-900 scale-110 ring-4 ring-blue-500/30' 
            : 'bg-blue-600 hover:scale-105 hover:bg-blue-700'
        }`}
      >
        <span className="leading-none">{index + 1}</span>
      </div>
      
      {/* Clean, Precise Tooltip */}
      {isHovered && !isActive && (
        <div className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 max-w-[240px] -translate-x-1/2 rounded-md bg-gray-900 px-2.5 py-1.5 shadow-md max-md:hidden">
          <p className="m-0 block truncate text-xs font-medium text-white max-w-[200px]">
            {annotation.comment}
          </p>
          {/* Tooltip Arrow */}
          <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-900"></div>
        </div>
      )}
    </div>
  );
};

export default AnnotationPin;