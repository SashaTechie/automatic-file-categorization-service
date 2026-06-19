import {Stack} from "../layout/Stack.tsx";
import {Text} from "./Text.tsx";

import '../../styles/components/ProgressBar.css';

interface ProgressBarProps {
    className?: string;
    statistics: string;
    value: number;
    maxValue?: number;
}

export const ProgressBar = ({
    className,
    statistics,
    value,
    maxValue = 10
}: ProgressBarProps) => {
    return (
        <Stack className={`progress-bar__wrapper ${className}`.trim()}>
            <progress value={value} max={maxValue} className={`progress-bar`} />
            <Text text={statistics} className={`progress-bar__statistics`} />
        </Stack>
    );
};