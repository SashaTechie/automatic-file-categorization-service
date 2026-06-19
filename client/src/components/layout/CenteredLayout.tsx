import * as React from "react";

import '../../styles/components/CenteredLayout.css';

interface CenteredLayoutProps {
    children: React.ReactNode; // Передавать серию компонентов
}

export const CenteredLayout = ({children}: CenteredLayoutProps) => {
    return (
        <div className="centered-layout">
            {children}
        </div>
    );
};