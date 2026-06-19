import '../../styles/components/Header.css';
import {Stack} from "./Stack.tsx";

interface HeaderProps {
    children: React.ReactNode;
    className?: string;
}

export const Header = ({
    children,
    className = ''
}: HeaderProps) => {
    return (
        <header className={`header header-${className}`}>
            <Stack variant={"horizontal"} className={"header__stack"}>
                {children}
            </Stack>
        </header>
    )
}