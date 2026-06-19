import { apiClient } from './client';

export interface LoginRequest {
    login: string;
    password: string;
}

export interface RegisterRequest {
    login: string;
    password: string;
    quota: number;
}

export interface UserResponse {
    login: string;
    quota: number;
    registeredAt: string;
}

export const authApi = {
    login: (request: LoginRequest) =>
        apiClient.post<UserResponse>('/auth/login', request),

    register: (request: RegisterRequest) =>
        apiClient.post<UserResponse>('/auth/register', request),
};