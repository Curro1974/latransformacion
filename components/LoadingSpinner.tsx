
import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center h-96 text-center">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
    <h2 className="mt-6 text-2xl font-semibold text-slate-300">{message}</h2>
    <p className="mt-2 text-slate-400">This might take a moment.</p>
  </div>
);
