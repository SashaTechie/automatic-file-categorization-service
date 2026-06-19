import '../../styles/components/Card.css';
import * as React from "react";

interface CardProps {
    className?: string;
    children: React.ReactNode;
}

export const Card = ({
    className = '',
    children
}: CardProps) => {
    return (
        <div className={`card ${className}`}>
            {children}
        </div>
    )
}