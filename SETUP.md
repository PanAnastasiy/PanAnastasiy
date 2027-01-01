# Обновление баннера

1. Создай [fine-grained token](https://github.com/settings/personal-access-tokens/new) для нужного владельца. Выбери только разрешённые для статистики закрытые репозитории и выдай Contents — Read-only. Для данных организации может понадобиться одобрение. Один такой токен охватывает одного владельца.
2. В [Actions secrets](https://github.com/PanAnastasiy/PanAnastasiy/settings/secrets/actions) добавь секрет PROFILE_TOKEN для личных проектов. Для PanSolutions добавь PANSOLUTIONS_TOKEN с владельцем PanSolutions и доступом Contents — Read-only к проектам организации. Если PROFILE_TOKEN уже видит обе группы, второй секрет не нужен. Не добавляй токен в файлы проекта. Права записи в профиль используются отдельно через встроенный GITHUB_TOKEN.
3. Опубликуй README.md, activity.cjs, profile.cjs, banners/portrait.png, banners/activity.json, banners/profile.gif, banners/profile.svg, banners/profile.png и .github/workflows/profile.yml в основной ветке. Запусти Actions → Refresh profile artwork → Run workflow. Дальше проверка запланирована каждые шесть часов UTC. Для прямого обновления GIF, SVG и PNG ветка должна разрешать запись боту.

Публичный снимок содержит названия проектов, даты и числа. Если оба секрета отсутствуют, обновляется только LeetCode. При ошибке API сохраняется последний успешный снимок. Перед добавлением новых проектов проверь, что их названия можно раскрывать.

Сборщик учитывает всех авторов за всё время по всем существующим веткам. Внутри репозитория один SHA считается один раз. Последняя дата определяется по времени коммитера в UTC. График LeetCode заканчивается днём последнего добавленного номера задачи. Ветки секций и открытый pull request служат оформлением профиля.

Чтобы обновить карточки после изменения описаний, запусти node cards.cjs с установленным simple-icons@13.21.0. Добавь файлы banners/repo-*.svg вместе с README.md. Карточки не требуют доступа к токенам.
