# NovaAI Web 0.5 — Multi-Provider

## Что реализовано
- Выбор OpenAI, OpenRouter, DeepSeek, Groq, Mistral, Together AI и Fireworks AI.
- Единый формат Chat Completions через серверный шлюз.
- API-ключи не вводятся и не сохраняются в браузере.
- История чата хранится локально в браузере и экспортируется в JSON.

## Важно
Провайдеры и API-модели могут иметь разные условия, цены, доступность и возрастные требования. Проверь их с родителем/опекуном перед созданием аккаунта или использованием платного API. Не добавляй ключи в GitHub, HTML или JavaScript.

## Публикация фронтенда
Замени в GitHub Pages файлы `index.html`, `app.js`, `styles.css`, `manifest.webmanifest` содержимым этой папки. `README.md` можно заменить. Путь сайта останется прежним.

## Серверный шлюз (Cloudflare Workers)
1. Создай Worker и вставь `worker/worker.js` в редактор Worker.
2. В Settings → Variables and Secrets добавь нужные секреты: `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `DEEPSEEK_API_KEY`, `GROQ_API_KEY`, `MISTRAL_API_KEY`, `TOGETHER_API_KEY`, `FIREWORKS_API_KEY`. Добавляй только ключи тех провайдеров, которыми действительно пользуешься.
3. Добавь переменную `ALLOWED_ORIGIN` со значением точного адреса своего GitHub Pages сайта, например `https://USERNAME.github.io`.
4. Deploy Worker. Его URL будет вида `https://novaai-gateway.USERNAME.workers.dev`.
5. В настройках NovaAI укажи URL Worker, выбери провайдера и введи точный идентификатор модели, поддерживаемый этим провайдером.

## Ограничения текущей версии
- Gemini и Anthropic пока не включены: у них отдельные форматы API, для них нужны специальные адаптеры.
- Используется общий формат Chat Completions; поддержка параметров зависит от конкретной модели.
- Для production нужны лимиты запросов, контроль расходов, аутентификация пользователей и журналирование без секретов.
