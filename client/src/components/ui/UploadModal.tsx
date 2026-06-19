import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Stack } from '../layout/Stack';
import { Text } from './Text';
import { Upload, Plus, Trash2, ChevronRight, ChevronDown } from 'lucide-react';
import '../../styles/components/UploadModal.css';

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpload: (files: File[], tagsByLevel: Record<string, string[]>, depth: number) => Promise<void>;
    userLogin: string;
}

export const UploadModal = ({ isOpen, onClose, onUpload, userLogin }: UploadModalProps) => {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    // Точное соответствие структуре бэкенда: ключ = родитель, значение = массив дочерних тегов
    const [tagsByLevel, setTagsByLevel] = useState<Record<string, string[]>>({ root: [] });
    const [inputValues, setInputValues] = useState<Record<string, string>>({});
    const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set(['root']));
    const [isUploading, setIsUploading] = useState(false);
    const MAX_DEPTH = 5;

    const handleAddTag = (parentKey: string, parentDepth: number) => {
        const value = inputValues[parentKey]?.trim();
        if (!value || parentDepth >= MAX_DEPTH) return;

        // Проверка на дубликаты
        if (tagsByLevel[parentKey]?.includes(value)) return;

        setTagsByLevel(prev => ({
            ...prev,
            [parentKey]: [...(prev[parentKey] || []), value]
        }));
        setInputValues(prev => ({ ...prev, [parentKey]: '' }));
        setExpandedKeys(prev => new Set([...prev, parentKey]));
    };

    const handleRemoveTag = (parentKey: string, tagToRemove: string) => {
        setTagsByLevel(prev => {
            const newMap = { ...prev };
            newMap[parentKey] = (newMap[parentKey] || []).filter(t => t !== tagToRemove);

            // Каскадное удаление всей подветки
            const removeRecursive = (key: string) => {
                const children = [...(newMap[key] || [])];
                delete newMap[key];
                children.forEach(removeRecursive);
            };
            removeRecursive(tagToRemove);

            return newMap;
        });
    };

    const toggleExpand = (key: string) => {
        setExpandedKeys(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setSelectedFiles(prev => [...prev, ...Array.from(e.target.files)]);
        }
    };

    const handleRemoveFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0) return;
        setIsUploading(true);
        try {
            // Вычисляем реальную глубину дерева для отправки
            let calculatedDepth = 0;
            const calcDepth = (key: string, depth: number) => {
                calculatedDepth = Math.max(calculatedDepth, depth);
                (tagsByLevel[key] || []).forEach(child => calcDepth(child, depth + 1));
            };
            calcDepth('root', 0);

            await onUpload(selectedFiles, tagsByLevel, calculatedDepth > 0 ? calculatedDepth : 1);
            handleClose();
        } catch (error) {
            console.error('Ошибка загрузки:', error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleClose = () => {
        setSelectedFiles([]);
        setTagsByLevel({ root: [] });
        setInputValues({});
        setExpandedKeys(new Set(['root']));
        onClose();
    };

    // Рекурсивный рендер узла дерева тегов
    const renderTagTree = (parentKey: string, currentDepth: number) => {
        const children = tagsByLevel[parentKey] || [];
        const isExpanded = expandedKeys.has(parentKey);
        const canAddMore = currentDepth < MAX_DEPTH;
        const indent = parentKey === 'root' ? 0 : (currentDepth - 1) * 20 + 12;

        return (
            <div key={parentKey} className="tag-branch-wrapper">
                {/* Поле ввода для добавления детей к этому родителю — ПЕРЕД списком */}
                {canAddMore && (
                    <Stack variant="horizontal" gap={10} className="tag-input-row" style={{ paddingLeft: indent }}>
                        <input
                            type="text"
                            placeholder={currentDepth === 0
                                ? "Добавьте категорию 1 уровня..."
                                : `Подкатегория для "${parentKey}"...`}
                            value={inputValues[parentKey] || ''}
                            onChange={(e) => setInputValues(prev => ({ ...prev, [parentKey]: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddTag(parentKey, currentDepth)}
                            className="tag-input-new"
                            disabled={isUploading}
                        />
                        <Button
                            label={<Plus size={16} />}
                            variant="primary"
                            type="button"
                            onClick={() => handleAddTag(parentKey, currentDepth)}
                            disabled={!inputValues[parentKey]?.trim() || isUploading}
                        />
                    </Stack>
                )}

                {/* Список детей этого родителя */}
                <div className="tag-children-list" style={{ paddingLeft: parentKey === 'root' ? 0 : indent }}>
                    {children.map(tag => {
                        return (
                            <div key={tag} className="tag-node-row">
                                <Stack variant="horizontal" gap={8} className="tag-item-new">
                                    <button
                                        className="tag-remove-new"
                                        onClick={() => handleRemoveTag(parentKey, tag)}
                                        disabled={isUploading}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                    <span className="tag-name">{tag}</span>
                                </Stack>
                                {isExpanded && renderTagTree(tag, currentDepth + 1)}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Загрузка файлов">
            <Stack variant="vertical" gap={20}>
                {/* Выбор файлов */}
                <div className="upload-section-new">
                    <label className="upload-label-new">
                        <input type="file" multiple onChange={handleFileSelect} className="file-input-new" disabled={isUploading} />
                        <Stack variant="horizontal" gap={10} className="upload-button-new">
                            <Upload size={20} />
                            <span>Выбрать файлы</span>
                        </Stack>
                    </label>
                    {selectedFiles.length > 0 && (
                        <div className="file-list-new">
                            <Text text={`Выбрано файлов: ${selectedFiles.length}`} variant="base" />
                            <div className="file-items-new">
                                {selectedFiles.map((file, index) => (
                                    <div key={index} className="file-item-new">
                                        <span className="file-name-new">{file.name}</span>
                                        <span className="file-size-new">{(file.size / 1024).toFixed(1)} KB</span>
                                        <button className="file-remove-new" onClick={() => handleRemoveFile(index)} disabled={isUploading}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Иерархия категорий */}
                <div className="tags-section-new">
                    <Text text="Иерархия категоризации (до 5 уровней)" variant="section-title" />
                    <div className="tag-tree-container" style={{ maxHeight: '300px', overflowY: 'auto', padding: '8px', background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
                        {renderTagTree('root', 0)}
                    </div>
                    {Object.keys(tagsByLevel).length <= 1 && !tagsByLevel['root']?.length && (
                        <Text text="Добавьте хотя бы одну категорию для активации ИИ-классификации" variant="base" style={{ marginTop: 8, color: '#888', fontSize: 13 }} />
                    )}
                </div>

                {/* Кнопки действий */}
                <Stack variant="horizontal" gap={10} className="modal-actions-new">
                    <Button
                        label={isUploading ? 'Загрузка...' : 'Загрузить'}
                        variant="primary"
                        type="button"
                        onClick={handleUpload}
                        disabled={selectedFiles.length === 0 || isUploading}
                    />
                    <Button
                        label="Отмена"
                        variant="text"
                        type="button"
                        onClick={handleClose}
                        disabled={isUploading}
                    />
                </Stack>
            </Stack>
        </Modal>
    );
};