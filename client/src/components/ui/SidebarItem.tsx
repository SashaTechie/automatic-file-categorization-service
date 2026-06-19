import '../../styles/components/SidebarItem.css';

interface SidebarItemProps {
    label: React.ReactNode;
    isActive?: boolean;
    onClick?: () => void;
    className?: string;
}

export const SidebarItem = ({
    label,
    isActive = false,
    onClick,
    className = ''
}: SidebarItemProps) => {
    return (
        <div
            className={`sidebar-item ${isActive ? 'sidebar-item--active' : ''} ${className}`.trim()}
            onClick={onClick}
            role={"button"}
        >
            {label}
        </div>
    );
};