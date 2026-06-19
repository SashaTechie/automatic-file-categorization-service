import {CenteredLayout} from "../components/layout/CenteredLayout.tsx";
import {Card} from "../components/ui/Card.tsx";
import {Text} from "../components/ui/Text.tsx";
import {TextBox} from "../components/ui/TextBox.tsx";
import {Button} from "../components/ui/Button.tsx";
import {Stack} from "../components/layout/Stack.tsx";
import {useState} from "react";
import {ApiError, type User} from "../api/client.ts";
import {authApi} from "../api/authApi.ts";

import '../styles/components/LoginPage.css';

interface LoginPageProps {
    onLogin: (user: User) => void;
}

export const LoginPage = ({ onLogin }: LoginPageProps) => {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await authApi.login({ login, password });
            onLogin(response); // Передаём пользователя в App
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError('Произошла непредвиденная ошибка');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            await authApi.register({
                login,
                password
            });
            alert('Регистрация успешна! Теперь войдите.');
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError('Произошла непредвиденная ошибка');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Stack variant={"vertical"} className={"page login-page"}>
            <CenteredLayout>
                <Card className={"authentication-card"}>
                    <Text text={"Аутентификация"} variant={"page-title"} />

                    {error && (
                        <div className={"error-message"}>
                            <Text text={error} variant={"error"} />
                        </div>
                    )}

                    <form onSubmit={handleLogin} className={"login-form"}>
                        <Stack variant={"vertical"} gap={10}>
                            <TextBox
                                variant={"base"}
                                label={"Логин"}
                                value={login}
                                onChange={setLogin}
                                type={"text"}
                                disabled={isLoading}
                            />
                            <TextBox
                                variant={"base"}
                                label={"Пароль"}
                                value={password}
                                onChange={setPassword}
                                type={"password"}
                                disabled={isLoading}
                            />
                        </Stack>
                        <Stack variant={"horizontal"} className={"login-page__buttons-stack"}>
                            <Button
                                label={"Войти"}
                                variant={"primary"}
                                type={"submit"}
                                disabled={isLoading}
                            />
                            <Button
                                label={"Зарегистрироваться"}
                                variant={"text"}
                                type={"button"}
                                onClick={handleRegister}
                                disabled={isLoading}
                            />
                        </Stack>
                    </form>
                </Card>
            </CenteredLayout>
        </Stack>
    );
};