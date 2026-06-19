import * as React from "react";

import '../../styles/components/Button.css';

type ButtonVariants = 'primary' | 'secondary' | 'text';
type ButtonTypes = 'submit' | 'button';

interface ButtonProps {
    label: React.ReactNode; // Возможность вложить иконку
    variant: ButtonVariants;
    type: ButtonTypes;
    onClick?: () => void;
    disabled?: boolean;
    className?: string;
}

export const Button = ({
    label,
    variant,
    type,
    onClick,
    disabled = false,
    className = '',
}: ButtonProps) => {
    return (
        <button
            className={`button button-${variant} ${className}`.trim()}
            type={type}
            onClick={onClick}
            disabled={disabled}
        >
            {label}
        </button>
    )
};