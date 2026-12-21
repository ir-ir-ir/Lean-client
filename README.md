# Lean-client
```
LeanClient/
├── index.html                  ← точка входа HTML
├── package.json                ← зависимости
├── vite.config.ts              ← настройки Vite + прокси на бэкенд
├── .gitignore
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── eslint.config.js
├── public/                     ← статика (favicon)
└── src/
    ├── main.tsx                ← точка входа React
    ├── App.tsx                 ← главный компонент: вкладки, состояние задач и выбранного пункта
    ├── App.css                 ← стили главного экрана, колонок, вкладок, модалок, таблиц и меню
    ├── index.css               ← глобальные стили
    │
    ├── types/
    │   └── api.ts              ← типы для всех API-ответов/запросов (Task, TasksResponse, Material, Workshop и т.д.)
    │
    ├── api/
    │   └── client.ts           ← fetch-обёртка + функции под эндпоинты (пока не подключена)
    │
    └── components/
        ├── TaskColumn.tsx      ← колонка (Waiting / Started / Done): заголовок, карточки, кнопка «Очистить Done»
        ├── TaskCard.tsx        ← карточка задачи: номер по центру, меню «⋮» (редактировать/удалить), кнопка Start/Done
        ├── CreateTaskForm.tsx  ← модальная форма создания задачи (продукт, спецификация, количество)
        ├── EditTaskForm.tsx    ← модальная форма редактирования задачи (предзаполненные поля)
        └── MaterialsView.tsx   ← вкладка «Материалы»: таблица остатков для выбранного пункта
                                   (редактируемые ячейки, корзина справа, подтверждение удаления)
```
