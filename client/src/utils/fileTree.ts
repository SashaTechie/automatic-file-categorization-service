import type { FileData } from '../api/filesApi';

export interface FolderNode {
    name: string;
    level: number;
    path: string;          // уникальный путь для идентификации (например, "Работа/Отчеты")
    files: FileData[];     // файлы, находящиеся непосредственно в этой папке
    children: FolderNode[];
}

export const buildFileTree = (files: FileData[]): FolderNode => {
    const root: FolderNode = {
        name: 'Все файлы',
        level: 0,
        path: '',
        files: [],
        children: []
    };

    for (const file of files) {
        // Сортируем категории по уровню (от корня к листьям)
        const sortedCategories = [...file.categories].sort((a, b) => a.categoryLevel - b.categoryLevel);

        if (sortedCategories.length === 0) {
            // Файл без категорий — в корень
            root.files.push(file);
            continue;
        }

        // Идём по иерархии категорий, создавая папки при необходимости
        let currentFolder = root;
        let currentPath = '';

        for (const category of sortedCategories) {
            currentPath = currentPath ? `${currentPath}/${category.categoryName}` : category.categoryName;

            let childFolder = currentFolder.children.find(c => c.path === currentPath);
            if (!childFolder) {
                childFolder = {
                    name: category.categoryName,
                    level: category.categoryLevel,
                    path: currentPath,
                    files: [],
                    children: []
                };
                currentFolder.children.push(childFolder);
            }
            currentFolder = childFolder;
        }

        // Добавляем файл в самую глубокую папку
        currentFolder.files.push(file);
    }

    return root;
};