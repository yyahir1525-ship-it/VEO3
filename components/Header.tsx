
import React from 'react';

const SparkleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.25a.75.75 0 01.75.75v3.026a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM8.28 8.28a.75.75 0 011.06-1.06l2.122 2.122a.75.75 0 11-1.06 1.06L8.28 8.28zM3 12a.75.75 0 01.75-.75h3.026a.75.75 0 010 1.5H3.75A.75.75 0 013 12zM8.28 15.72a.75.75 0 01-1.06 1.06l-2.122-2.122a.75.75 0 011.06-1.06l2.122 2.122zM12 21a.75.75 0 01-.75-.75v-3.026a.75.75 0 011.5 0V20.25a.75.75 0 01-.75.75zM15.72 15.72a.75.75 0 011.06 1.06l-2.122 2.122a.75.75 0 01-1.06-1.06l2.122-2.122zM21 12a.75.75 0 01-.75.75h-3.026a.75.75 0 010-1.5H20.25a.75.75 0 01.75.75zM15.72 8.28a.75.75 0 011.06-1.06l2.122 2.122a.75.75 0 11-1.06 1.06L15.72 8.28z" />
  </svg>
);

export const Header: React.FC = () => {
  return (
    <header className="container mx-auto px-4 py-4">
      <div className="flex items-center justify-center text-center">
        <SparkleIcon className="w-8 h-8 text-cyan-400 mr-3" />
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 text-transparent bg-clip-text">
            ProductDirector AI
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Cinematic Ad Generation Engine
          </p>
        </div>
      </div>
    </header>
  );
};
