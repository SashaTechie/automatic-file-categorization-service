import { useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import type { User } from './api/client';
import './App.css';

function App() {
    // 1. Инициализируем состояние сразу из localStorage
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const savedUser = localStorage.getItem('currentUser');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const handleLogin = (user: User) => {
        setCurrentUser(user);
        // 2. Сохраняем пользователя в localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
    };

    const handleLogout = () => {
        setCurrentUser(null);
        // 3. Удаляем пользователя из localStorage
        localStorage.removeItem('currentUser');
    };

    const handleUpdateQuota = (newQuota: number) => {
        if (currentUser) {
            const updatedUser = { ...currentUser, quota: newQuota };
            setCurrentUser(updatedUser);
            // 4. Обновляем данные в localStorage
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        }
    };

    if (!currentUser) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <HomePage
            user={currentUser}
            onLogout={handleLogout}
            onUpdateQuota={handleUpdateQuota}
        />
    );
}

export default App;