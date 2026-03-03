import React from 'react';

export const Button = ({ children, onClick, className = '' }: { children: React.ReactNode, onClick?: () => void, className?: string }) => {
  return (
    <button 
      onClick={onClick}
      className={`px-6 py-3 rounded-lg font-bold text-white transition-all transform hover:scale-105 active:scale-95 ${className || 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-300'}`}
    >
      {children}
    </button>
  );
};

export const Card = ({ title, description, children }: { title: string, description?: string, children: React.ReactNode }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-8 border border-gray-100">
      <h3 className="text-2xl font-bold mb-2 text-gray-800">{title}</h3>
      {description && <p className="text-gray-500 mb-6">{description}</p>}
      <div className="mt-4">
        {children}
      </div>
    </div>
  );
};
