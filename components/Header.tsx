
import React from 'react';

const BotIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
        <path d="M12 17c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
        <circle cx="8.5" cy="12" r="1.5"/>
        <circle cx="15.5" cy="12" r="1.5"/>
    </svg>
);


export const Header: React.FC = () => {
    return (
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-800 shadow-lg p-4 flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-full">
               <BotIcon/>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-wide">Delimi AI</h1>
        </header>
    );
};
