# Публикация демоверсии

Репозиторий [Klema120/focus-alatyr](https://github.com/Klema120/focus-alatyr) предназначен для публичного предварительного просмотра на [GitHub Pages](https://klema120.github.io/focus-alatyr/). Публикацию выполняет [workflow Pages](https://github.com/Klema120/focus-alatyr/actions/workflows/pages.yml).

1. В Settings → Pages выберите источник GitHub Actions.
2. Для нового расположения исправьте SITE_ORIGIN в .github/workflows/pages.yml и значение по умолчанию в scripts/pages.mjs. BASE_PATH строится из имени репозитория. Для корня домена нужен путь /.
3. Выполните npm ci, npm run lint, npm run test и npm run test:e2e. Установите браузеры командой из README.
4. Отправьте изменения в main либо запустите workflow вручную. Задание проверяет код, запускает Vitest, создаёт HTML и проверяет локальные ссылки. Задание deploy отправляет только dist в Pages. Секреты для ВКонтакте отсутствуют.
5. После завершения откройте сайт, обновите страницу /focus-alatyr/services/mug/ и перейдите в конструктор. Неверный URL должен вернуть 404.html.

## Локальная проверка подкаталога

```powershell
$env:BASE_PATH = '/focus-alatyr/'
$env:SITE_ORIGIN = 'https://klema120.github.io'
npm run build
node scripts/check.mjs
npm run preview
```

В обычной локальной сборке переменная BASE_PATH отсутствует, и сайт открывается от корня. При переносе dist между доменами пересоберите проект с соответствующими значениями.

## Индексация

Во всех HTML стоит noindex,nofollow. Сборка добавляет robots.txt с запретом обхода. Для подкаталога правило в robots.txt действует только при размещении в корне домена. Основное ограничение даёт метатег. Публичную ссылку сможет открыть любой, у кого она есть. При переходе к рабочему сайту после согласования обновите index.html, robots.txt в scripts/pages.mjs и ожидание в scripts/check.mjs. Не открывайте для индексации неподтверждённые позиции, заявки и 404. Убедитесь, что sitemap.xml содержит правильные абсолютные ссылки. Не храните в репозитории клиентские материалы.

[Инструкция GitHub по публикации через Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
