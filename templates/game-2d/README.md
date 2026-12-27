# Вега — звёздный сбор

Игра на Phaser. Соберите 6 звёзд за 20 секунд. Управление мышью, стрелками или касанием. Локально доступны window.__forge.getState() и window.__forge.reset(42).

## Запуск

Node.js 24.12+ и pnpm 10.32.1. Выполни `pnpm install`, затем `pnpm dev`. Сохрани созданный pnpm-lock.yaml в Git. Для выпуска запусти `pnpm verify` и размести dist/ в корне сайта. Для браузерных тестов нужен Chrome или `pnpm exec playwright install chromium`.

Общие модули лежат в vendor/ у созданных из шаблона проектов. Версии указаны в forge.json.
