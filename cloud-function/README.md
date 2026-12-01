# Отправка заявок в Telegram (Yandex Cloud Functions)

1. В Telegram: у @userinfobot узнайте свой `chat_id`, затем откройте своего бота и нажмите **Start** (иначе бот не сможет вам писать).
2. Yandex Cloud → Cloud Functions → создать функцию, среда выполнения **nodejs18** (или новее), точка входа `index.handler`, код из `index.js`.
3. Переменные окружения функции:
   - `BOT_TOKEN` — токен бота
   - `CHAT_ID` — ваш chat_id
   - `ALLOWED_ORIGIN` — `https://abcp-master.ru`
4. Включите у функции **публичный доступ** (Сделать функцию публичной).
5. Скопируйте ссылку вызова (`https://functions.yandexcloud.net/<id>`) и вставьте в `data-endpoint=""` у формы
   в `index.html` и `contacts/index.html`.
6. В Метрике создайте JavaScript-цели: `form_submit`, `click_phone`, `click_telegram`, `click_max`.

Токен храните только в переменных функции. Если токен засветился в чате или репозитории, перевыпустите его у @BotFather (`/revoke`).
