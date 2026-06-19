import { useState } from 'react';
import type { FolderNode } from '../../utils/fileTree';
import { ChevronRight, ChevronDown, Folder } from 'lucide-react';
import { Stack } from '../layout/Stack';
import { Text } from '../ui/Text';
import '../../styles/components/FolderTree.css';

interface FolderTreeProps {
    node: FolderNode;
    selectedPath: string | null;
    onSelectFolder: (path: string | null) => void;
    depth?: number;
}

export const FolderTree = ({ node, selectedPath, onSelectFolder, depth = 0 }: FolderTreeProps) => {
    const [isExpanded, setIsExpanded] = useState(depth < 1);
    const hasChildren = node.children.length > 0;
    const isSelected = selectedPath === node.path;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasChildren) {
            setIsExpanded(!isExpanded);
        }
    };

    const handleSelect = () => {
        onSelectFolder(node.path || null);
    };

    const totalFiles = node.files.length + node.children.reduce((acc, c) => acc + c.files.length, 0);

    return (
        <div className="folder-tree-node">
            <div
                className={`folder-tree-item ${isSelected ? 'folder-tree-item--selected' : ''}`}
                style={{ paddingLeft: `${depth * 16 + 8}px` }}
            >
                {hasChildren ? (
                    <span className="folder-tree-toggle" onClick={handleToggle}>
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </span>
                ) : (
                    <span className="folder-tree-toggle-placeholder" />
                )}

                <Stack variant="horizontal" gap={8} className="folder-tree-content" onClick={handleSelect}>
                    <Folder size={16} className="folder-tree-icon" />
                    <Text text={node.name} variant="base" className="folder-tree-name" />
                    <Text text={totalFiles.toString()} variant="base" className="folder-tree-count" />
                </Stack>
            </div>

            {isExpanded && (
                <Stack variant="vertical" className="folder-tree-children">
                    {node.children.map(child => (
                        <FolderTree
                            key={child.path}
                            node={child}
                            selectedPath={selectedPath}
                            onSelectFolder={onSelectFolder}
                            depth={depth + 1}
                        />
                    ))}
                </Stack>
            )}
        </div>
    );
};