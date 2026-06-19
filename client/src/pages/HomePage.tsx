import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Text } from '../components/ui/Text';
import { Button } from '../components/ui/Button';
import { Sidebar } from '../components/layout/Sidebar';
import { Stack } from '../components/layout/Stack';
import { ProgressBar } from '../components/ui/ProgressBar';
import { FolderTree } from '../components/ui/FolderTree';
import { FileList } from '../components/ui/FileList';
import { UploadModal } from '../components/ui/UploadModal';
import { filesApi, type FileData } from '../api/filesApi';
import { buildFileTree, type FolderNode } from '../utils/fileTree';
import {LogOut, Search} from 'lucide-react';
import type { User } from '../api/client';

import '../styles/components/HomePage.css';
import {SearchResultsModal} from "../components/ui/SearchResultsModal.tsx";

interface HomePageProps {
    user: User;
    onLogout: () => void;
    onUpdateQuota: (newQuota: number) => void;
}

export const HomePage = ({ user, onLogout, onUpdateQuota }: HomePageProps) => {
    const [files, setFiles] = useState<FileData[]>([]);
    const [selectedPath, setSelectedPath] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<FileData[]>([]);
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

    useEffect(() => {
        loadFiles();
    }, [user.login]);

    const loadFiles = async () => {
        setIsLoading(true);
        try {
            const data = await filesApi.getFiles(user.login);
            setFiles(data);
        } catch (err) {
            console.error('Ошибка загрузки файлов:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = () => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return;

        const filtered = files.filter(file => {
            const matchName = file.originalName.toLowerCase().includes(query);
            const matchTags = file.categories.some(c => c.categoryName.toLowerCase().includes(query));
            return matchName || matchTags;
        });

        setSearchResults(filtered);
        setIsSearchModalOpen(true);
    };

    const handleUpload = async (
        files: File[],
        tagsByLevel: Record<string, string[]>,
        depth: number
    ) => {
        try {
            await filesApi.uploadFiles(files, user.login, tagsByLevel, depth);
            await loadFiles();
        } catch (error) {
            console.error('Ошибка загрузки файлов:', error);
            throw error;
        }
    };

    const handleDelete = async (fileId: number) => {
        if (!confirm('Удалить файл?')) return;
        try {
            await filesApi.deleteFile(fileId);
            await loadFiles();
        } catch (err) {
            console.error('Ошибка удаления:', err);
        }
    };

    const fileTree = buildFileTree(files);

    const getFilesForPath = (path: string | null): FileData[] => {
        if (!path) return fileTree.files;
        const findFolder = (node: FolderNode): FolderNode | null => {
            if (node.path === path) return node;
            for (const child of node.children) {
                const found = findFolder(child);
                if (found) return found;
            }
            return null;
        };
        const folder = findFolder(fileTree);
        return folder?.files ?? [];
    };

    const formatQuota = (bytes: number): string => {
        const gb = bytes / (1024 * 1024 * 1024);
        return `${gb.toFixed(1)} GB`;
    };

    const usedSpace = files.reduce((sum, f) => sum + f.size, 0);
    const displayedFiles = getFilesForPath(selectedPath);

    return (
        <Stack variant="vertical" className="page home-page">
            <Header className="home-page__header">
                <div className="header__search">
                    <input
                        type="text"
                        placeholder="Поиск по имени или тегу..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <button onClick={handleSearch} title="Найти">
                        <Search size={18} />
                    </button>
                </div>

                <Stack variant="horizontal" gap={10}>
                    <Text text={`Здравствуйте, ${user.login}`} variant="base" className={"header__greeting"} />
                    <Button
                        label={<LogOut />}
                        variant="secondary"
                        type="button"
                        onClick={onLogout}
                    />
                </Stack>
            </Header>

            <Stack variant="horizontal" className="content">
                <Sidebar>
                    <Button
                        label={"Загрузить"}
                        variant="primary"
                        type="button"
                        className="add-button"
                        onClick={() => setIsUploadModalOpen(true)}
                    />
                    <Text text="Категории" variant="section-title" />
                    {isLoading ? (
                        <div>Загрузка...</div>
                    ) : (
                        <FolderTree
                            node={fileTree}
                            selectedPath={selectedPath}
                            onSelectFolder={setSelectedPath}
                        />
                    )}
                    <ProgressBar
                        statistics={`${formatQuota(usedSpace)} из ${formatQuota(user.quota)}`}
                        value={usedSpace}
                        maxValue={user.quota}
                    />
                </Sidebar>

                <div className="file-list-container">
                    <Text
                        text={selectedPath ?? 'Все файлы'}
                        variant="section-title"
                    />
                    <FileList files={displayedFiles} onDelete={handleDelete} />
                </div>
            </Stack>

            <UploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onUpload={handleUpload}
                userLogin={user.login}
            />

            <SearchResultsModal
                isOpen={isSearchModalOpen}
                onClose={() => setIsSearchModalOpen(false)}
                results={searchResults}
                onDelete={handleDelete}
            />
        </Stack>
    );
};