import {useId} from "react";

import '../../styles/components/TextBox.css';

type TextBoxVariants = "base" | "search";
type TextBoxTypes = "text" | "password" | "number";

interface TextBoxProps {
    variant: TextBoxVariants;
    label: string;
    placeholder?: string;
    value: string;
    onChange?: (value: string) => void;
    type: TextBoxTypes;
}

export const TextBox = ({
    variant,
    label,
    placeholder,
    value,
    onChange,
    type
}: TextBoxProps) => {
    const id: string = useId(); // unique ID hook

    return (
        <div className={"textbox-wrapper"}>
            <label htmlFor={id} className={"textbox-label"}>{label}</label>
            <input
                id={id}
                type={type}
                className={`textbox textbox--${variant}`}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
            />
        </div>
    );
};