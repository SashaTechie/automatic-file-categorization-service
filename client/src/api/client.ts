const API_BASE_URL = 'http://localhost:5119/api';

export interface User {
    login: string;
    quota: number;
    registeredAt: string;
}

export class ApiError extends Error {
    constructor(
        public status: number,
        public message: string,
        public details?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    const data = await response.json();

    if (!response.ok) {
        throw new ApiError(
            response.status,
            data.message || 'Произошла ошибка',
            data
        );
    }

    return data;
}

export const apiClient = {
    async post<T>(endpoint: string, body: any): Promise<T> {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        return handleResponse<T>(response);
    },

    async postFormData<T>(endpoint: string, formData: FormData): Promise<T> {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            body: formData,
        });

        return handleResponse<T>(response);
    },

    async get<T>(endpoint: string): Promise<T> {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        return handleResponse<T>(response);
    },

    async delete(endpoint: string): Promise<void> {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'DELETE',
        });

        if (!response.ok) {
            const data = await response.json();
            throw new ApiError(response.status, data.message || 'Ошибка удаления');
        }
    }
};