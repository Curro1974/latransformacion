
import React from 'react';

interface ErrorDisplayProps {
  message: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => (
  <div className="flex items-center justify-center h-96">
    <div className="bg-red-900/50 border border-red-700 text-red-300 px-6 py-4 rounded-lg shadow-lg text-center">
        <h3 className="font-bold text-xl">An Error Occurred</h3>
        <p className="mt-2">{message}</p>
    </div>
  </div>
);
