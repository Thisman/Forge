# Forge 0.2.0

Шаблоны и общие модули для небольших проектов на TypeScript. Сам Forge живёт в одном репозитории. Каждый созданный проект получает свою историю Git, копии нужных модулей и собственные команды проверки.

## Создать проект из PowerShell

Нужны Node.js 24.12 или новее, Git и pnpm 10.32.1. При наличии Corepack можно выполнять `corepack pnpm` вместо `pnpm` для первоначальной установки. Для тестов нужен Chrome либо установленный Chromium Playwright.

```powershell
Set-Location D:\Projects\Forge
pnpm install --frozen-lockfile
.\forge.cmd list
.\forge.cmd create game-2d ..\StarRun
Set-Location ..\StarRun
pnpm install
pnpm verify
pnpm dev
```

Команда `D:\Projects\Forge\forge.cmd` работает из любой папки. В корне Forge также доступна `pnpm forge create admin ../Stock`. Родительский каталог должен существовать. CLI принимает имена папок из латинских букв, цифр, дефиса и подчёркивания. Существующую папку он не изменит. Для пропуска `git init` добавь `--no-git`. Коммиты, публикация и установка зависимостей автоматически не выполняются.

| Шаблон                               | Запуск демо из Forge                            | Что проверяется                                              |
| ------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------ |
| [landing](templates/landing)         | `pnpm --filter @forge/template-landing dev`     | Статическая страница и переключение плакатов                 |
| [admin](templates/admin)             | `pnpm --filter @forge/template-admin dev`       | Создание, поиск, изменение и удаление тиража с перезагрузкой |
| [game-2d](templates/game-2d)         | `pnpm --filter @forge/template-game-2d dev`     | Сбор звёзд мышью и касанием, перезапуск, стрелки             |
| [multiplayer](templates/multiplayer) | `pnpm --filter @forge/template-multiplayer dev` | Комнаты по коду, дуэль двух игроков, реванш и отключение     |

Перед публикацией лендинга замени адрес-заглушку. Админка использует localStorage без серверной авторизации. Для landing, admin и game-2d достаточно разместить dist/ в корне сайта.

## Сетевая игра

```powershell
.\forge.cmd create multiplayer ..\Duel
Set-Location ..\Duel
pnpm install
pnpm dev
```

Открой адрес из терминала в двух вкладках. В первой создай комнату, во второй введи шестисимвольный код. Для запуска собранной версии выполни `pnpm build`, затем `pnpm start`. Сервер Node.js обслуживает клиент и WebSocket на одном порту. Комнаты хранятся в памяти процесса. [Инструкция для локальной сети и размещения](templates/multiplayer/README.md).

## Навык Codex

[forge-create](skills/forge-create/SKILL.md) помогает выбрать шаблон, создать проект из любой рабочей папки и проверить результат. Для установки скопируй папку `skills/forge-create` в `$CODEX_HOME/skills` или `~/.codex/skills`, если CODEX_HOME не задан. По умолчанию навык ищет Forge в `D:\Projects\Forge`.

Пример запроса в Codex — «$forge-create создай админку Stock для учёта товаров с поиском по артикулу».

## Проверки

- `pnpm verify` запускает typecheck, lint, test, build и test:e2e. В Forge он проверяет общие пакеты, CLI и все шаблоны, в созданном проекте только сам проект.
- `pnpm screenshots` из Forge собирает шаблоны, открывает сборки в браузере и пишет снимки для двух размеров экрана в test-results/. Для multiplayer сохраняет лобби и матч. В продакшене проверяется отсутствие игрового API отладки.
- `pnpm test:standalone` генерирует отдельный временный репозиторий для каждого шаблона и выполняет установку и verify. Для multiplayer браузерные тесты запускаются с сервером Node.js. Запускай отдельно от общей проверки, поскольку они используют одни порты 4371–4374.
- `pnpm format` форматирует исходники через Prettier.
- Для Edge задай `$env:FORGE_BROWSER = "msedge"`. Для установки Chromium доступна команда `pnpm exec playwright install chromium`. Проверки используют два размера окна браузера на компьютере, 1440×900 и 390×844 с сенсорным вводом.

## Как устроен экспорт

В Forge шаблоны используют `workspace:*`. CLI копирует исходники прямых зависимостей @forge в vendor/ и записывает относительные ссылки `link:./vendor/...`. Имена и версии сохраняются в forge.json. После переноса каталога или клонирования проекта запускай pnpm install. Добавляй vendor/ и созданный pnpm-lock.yaml в Git. Для повторной установки с зафиксированным деревом используй pnpm install --frozen-lockfile.

Выпуск новой версии Forge не меняет ранее созданные проекты. Обновление снимка выполняется вручную. Перенеси пакет новой версии в vendor/, измени путь зависимости и версию в forge.json, затем выполни pnpm install и pnpm verify. Сохраняй старую версию до завершения проверки.

Подробности в [руководстве по расширению](docs/development.md) и [инструкциях для агента](AGENTS.md).
