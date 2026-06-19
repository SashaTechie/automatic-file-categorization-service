import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from './Button';
import '../../styles/components/UploadButton.css';

interface UploadButtonProps {
    onFilesSelected: (files: FileList) => void;
    disabled?: boolean;
}

export const UploadButton = ({ onFilesSelected, disabled = false }: UploadButtonProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onFilesSelected(e.target.files);
            // Сбрасываем value, чтобы можно было выбрать тот же файл повторно
            e.target.value = '';
        }
    };

    return (
        <div className="upload-button-container">
            <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleChange}
                className="upload-button-input"
                disabled={disabled}
            />
            <Button
                label={
                    <span className="upload-button-label">
                        <Upload size={16} />
                        <span>Добавить</span>
                    </span>
                }
                variant="primary"
                type="button"
                onClick={handleClick}
                disabled={disabled}
                className="upload-button"
            />
        </div>
    );
};