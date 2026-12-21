# Lean-client
```
LeanClient/
├── index.html                 ← точка входа HTML 
├── package.json               ← зависимости 
├── vite.config.ts             ← настройки Vite + прокси на бэкенд
├── .gitignore
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── eslint.config.js
├── public/                    ← статика 
└── src/
    ├── main.tsx               ← точка входа React 
    ├── App.tsx                ← главный компонент 
    ├── App.css                ← стили главного компонента
    ├── index.css              ← глобальные стили 
    │
    ├── types/
    │   └── api.ts             ← типы для всех API-ответов/запросов
    │
    ├── api/
    │   └── client.ts          ← fetch-обёртка + функции под эндпоинты
    │
    └── components/
        ├── WorkshopHeader.tsx ← заголовок: имя пункта + переименование
        ├── CreateTaskForm.tsx ← форма создания задачи
        ├── TaskColumn.tsx     ← колонка (Waiting / Started / Done)
        └── TaskCard.tsx       ← карточка одной задачи
```
