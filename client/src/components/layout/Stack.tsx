import '../../styles/components/Stack.css';

interface StackProps {
    children: React.ReactNode;
    variant?: 'vertical' | 'horizontal';
    gap?: number;
    className?: string;
    onClick?: () => void;
}

export const Stack = ({
    children,
    variant = 'vertical',
    gap = 0,
    className = '',
    onClick
}: StackProps) => {
    return (
        <div onClick={onClick} className={`stack-${variant} ${className}`} style={{gap}}>
            {children}
        </div>
    );
};