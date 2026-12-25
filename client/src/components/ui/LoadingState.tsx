


import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
    count?: number;
    variant?: 'skeleton' | 'spinner';
    message?: string;
    height?: number;
}

export function LoadingState({ count = 5, variant = 'skeleton', message = 'Chargement...', height = 92}: LoadingStateProps) {

    if (variant === 'spinner') {
        return (
        <div className="loading_state_spinner">
            <Loader2 size={32} className="spin" />
            <span>{message}</span>
        </div>
        );
    }

    return (
        <div className="loading_state_skeleton">
        {Array.from({ length: count }).map((_, i) => (
            <div
            key={i}
            className="loading_skeleton"
            style={{ height }}
            />
        ))}
        </div>
    );

}