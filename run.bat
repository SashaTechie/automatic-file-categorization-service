@echo off
chcp 65001 > nul

echo Запуск MinIO
cd /d "D:\Рабочий стол\Учёба\Диплом\Код\minio"
start "MinIO Server" .\exec\minio.exe server .\data --console-address ":9001"

timeout /t 5 /nobreak

echo Запуск .NET
cd /d "D:\Рабочий стол\Учёба\Диплом\Код\server\server"
start ".NET" dotnet run

timeout /t 5 /nobreak

echo Запуск Python
cd /d "D:\Рабочий стол\Учёба\Диплом\Код\ai_service"
start "Python AI Service" cmd /k "call .venv\Scripts\activate && python main.py"

timeout /t 5 /nobreak

echo Запуск Клиента
cd /d "D:\Рабочий стол\Учёба\Диплом\Код\client"
start "vite" npm run dev

echo Всё запущено.
pause