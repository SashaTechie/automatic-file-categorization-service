import { Modal } from './Modal';
import { FileList } from './FileList';
import { Text } from './Text';
import { Stack } from '../layout/Stack';
import type { FileData } from '../../api/filesApi';

interface SearchResultsModalProps {
    isOpen: boolean;
    onClose: () => void;
    results: FileData[];
    onDelete: (fileId: number) => void;
}

export const SearchResultsModal = ({ isOpen, onClose, results, onDelete }: SearchResultsModalProps) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Результаты поиска">
            {results.length > 0 ? (
                <FileList files={results} onDelete={onDelete} />
            ) : (
                <Stack variant="vertical" style={{ padding: '20px 0', alignItems: 'center' }}>
                    <Text text="По вашему запросу ничего не найдено" variant="base" style={{ color: '#888' }} />
                </Stack>
            )}
        </Modal>
    );
};