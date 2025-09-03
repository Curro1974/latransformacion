
import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="text-center mt-12 py-6 border-t border-slate-800">
            <p className="text-sm text-slate-500">
                Powered by AI, Driven by You.
            </p>
            <p className="text-xs text-slate-600 mt-1">
                Disclaimer: This plan is AI-generated. Consult with a healthcare professional before starting any new fitness program.
            </p>
        </footer>
    );
};
