import { apiClient } from './client';

export interface FileCategory {
    categoryLevel: number;
    categoryName: string;
    confidence: number;
}

export interface FileData {
    id: number;
    originalName: string;
    extension: string;
    mimeType: string;
    size: number;
    uploadedAt: string;
    status: string;
    categories: FileCategory[];
}

export const filesApi = {
    getFiles: (ownerLogin: string) =>
        apiClient.get<FileData[]>(`/files?ownerLogin=${encodeURIComponent(ownerLogin)}`),

    uploadFiles: async (
        files: File[],
        ownerLogin: string,
        tagsByLevel: Record<string, string[]>,
        depth: number
    ): Promise<FileData[]> => {
        const results: FileData[] = [];

        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('ownerLogin', ownerLogin);
            formData.append('depth', depth.toString());
            formData.append('tagsByLevelJson', JSON.stringify(tagsByLevel));

            const result = await apiClient.postFormData<FileData>('/files/upload', formData);
            results.push(result);
        }

        return results;
    },

    deleteFile: (fileId: number) =>
        apiClient.delete(`/files/${fileId}`),

    downloadFile: (fileId: number) =>
        `${import.meta.env.VITE_API_URL ?? 'http://localhost:5119/api'}/files/${fileId}/download`
};