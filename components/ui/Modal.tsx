import React, { Fragment } from 'react';
import { Icons } from './Icons';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md transition-all duration-500 animate-in fade-in" 
            onClick={onClose}
        >
            <div 
                className="bg-surface backdrop-filter backdrop-blur-3xl backdrop-saturate-150 border border-border rounded-3xl shadow-2xl w-full max-w-lg m-4 transform transition-all scale-100 animate-in zoom-in-95 duration-200" 
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h3 className="text-xl font-bold text-text-primary tracking-tight">{title}</h3>
                    <button 
                        onClick={onClose} 
                        className="p-2 rounded-full hover:bg-surface/10 text-text-secondary hover:text-text-primary transition-colors"
                    >
                       <Icons.Close className="h-5 w-5"/>
                    </button>
                </div>
                <div className="p-8">
                    {children}
                </div>
            </div>
        </div>
    );
};