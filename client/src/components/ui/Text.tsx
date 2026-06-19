import * as React from "react";

type TextVariants = 'page-title' | 'section-title' | 'base';

interface TextProps {
    text: React.ReactNode; // Расширение кастомизации внедрения текста
    variant?: TextVariants;
    className?: string;
}

export const Text = ({
    text,
    variant = 'base',
    className = '',
}: TextProps) => {
    switch (variant) {
        case 'page-title':
            return <h1 className={`text text-page-title ${className}`.trim()}>{text}</h1>;
        case 'section-title':
            return <h2 className={`text text-section-title ${className}`.trim()}>{text}</h2>;
        case 'base':
        default:
            return <p className={`text text-base ${className}`.trim()}>{text}</p>
    }
}