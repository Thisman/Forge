# @forge/game-debug

Внутри `if (import.meta.env.DEV)` вызови `const release = exposeDebug(window, api)`. Это установит `window.__forge` до вызова `release()`. Передавай только методы для локальных проверок. См. game-2d.
