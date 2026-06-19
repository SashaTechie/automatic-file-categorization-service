import {Stack} from "./Stack.tsx";

import '../../styles/components/Sidebar.css';

interface SidebarProps {
    children: React.ReactNode;
}

export const Sidebar = ({
    children
}: SidebarProps) => {
    return (
        <aside className={"sidebar"}>
            <Stack variant={"vertical"} className={"sidebar__stack"}>
                {children}
            </Stack>
        </aside>
    )
}