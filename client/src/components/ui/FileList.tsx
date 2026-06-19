import type { FileData } from '../../api/filesApi';
import { File, Download, Trash2 } from 'lucide-react';
import { Stack } from '../layout/Stack';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import '../../styles/components/FileList.css';

interface FileListProps {
    files: FileData[];
    onDelete: (fileId: number) => void;
}

const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} Б`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
};

export const FileList = ({ files, onDelete }: FileListProps) => {
    if (files.length === 0) {
        return (
            <div className="file-list-empty">
                <Text text="В этой папке нет файлов" variant="base" />
            </div>
        );
    }

    return (
        <Stack variant="vertical" className="file-list">
            {files.map(file => (
                <div key={file.id} className="file-card">
                    <Stack variant="horizontal" gap={12} className="file-card__header">
                        <File size={20} className="file-card__icon" />
                        <Stack variant="vertical" gap={4} className="file-card__info">
                            <Text text={file.originalName} variant="base" className="file-card__name" />
                            <Text
                                text={`${formatSize(file.size)} · ${file.status}`}
                                variant="base"
                                className="file-card__meta"
                            />
                        </Stack>
                    </Stack>

                    {file.categories.length > 0 && (
                        <Stack variant="horizontal" gap={8} className="file-card__tags">
                            {file.categories
                                .sort((a, b) => a.categoryLevel - b.categoryLevel)
                                .map((cat, idx) => (
                                    <span key={idx} className={`file-tag level-${cat.categoryLevel}`}>
                                        <Text text={cat.categoryName} variant="base" />
                                        <Text
                                            text={`${Math.round(cat.confidence * 100)}%`}
                                            variant="base"
                                            className="file-tag__confidence"
                                        />
                                    </span>
                                ))}
                        </Stack>
                    )}

                    <Stack variant="horizontal" gap={8} className="file-card__actions">
                        <a
                            href={`http://localhost:5119/api/files/${file.id}/download`}
                            className="file-action-btn"
                            title="Скачать"
                        >
                            <Download size={16} />
                        </a>
                        <Button
                            label={<Trash2 size={16} />}
                            variant="secondary"
                            type="button"
                            onClick={() => onDelete(file.id)}
                            className="file-action-btn file-action-btn--danger"
                        />
                    </Stack>
                </div>
            ))}
        </Stack>
    );
};