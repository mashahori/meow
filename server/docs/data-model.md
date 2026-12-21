# Data Model

## User

| Поле          | Тип          | Ограничения      |
| ------------- | ------------ | ---------------- |
| id            | UUID         | primary key      |
| email         | varchar(255) | unique, not null |
| password_hash | varchar(255) | not null         |
| created_at    | timestamp    | not null         |
| updated_at    | timestamp    | not null         |

## Budget

| Поле           | Тип           | Ограничения           |
| -------------- | ------------- | --------------------- |
| id             | UUID          | primary key           |
| user_id        | UUID          | FK -> users.id        |
| name           | varchar(100)  | not null              |
| start_date     | date          | not null              |
| end_date       | date          | not null              |
| initial_amount | numeric(12,0) | not null, >= 0        |
| currency       | char(3)       | FK -> currencies.code |
| status         | varchar(20)   | active / archived     |
| created_at     | timestamp     | not null              |
| updated_at     | timestamp     | not null              |

## Active budget

| Поле         | Тип       | Ограничения                        |
| ------------ | --------- | ---------------------------------- |
| user_id      | UUID      | FK -> users.id, part of primary key |
| budget_id    | UUID      | FK -> budgets.id, part of primary key |
| activated_at | timestamp | not null                           |

Первичный ключ: `(user_id, budget_id)`. У пользователя может быть несколько активных бюджетов.

## Currency

| Поле   | Тип          | Ограничения           |
| ------ | ------------ | --------------------- |
| code   | char(3)      | primary key, ISO 4217 |
| name   | varchar(100) | not null              |
| symbol | varchar(10)  | not null              |

Начальные записи справочника: `RUB`, `USD`, `EUR`. Запись `KZT` (казахстанский тенге) добавлена миграцией 011.

Денежные суммы хранятся в целых единицах валюты. Миграция 006 округляет ранее
сохранённые значения до ближайшего целого; расходы, которые округлились бы до
нуля, сохраняются как 1, чтобы расход оставался положительным.

## Category group

| Поле       | Тип         | Ограничения      |
| ---------- | ----------- | ---------------- |
| slug       | varchar(50) | primary key      |
| sort_order | smallint    | unique, not null |

Системный справочник, общий для всех пользователей и бюджетов; заполняется миграцией 008.
Названия групп в БД не хранятся: клиент переводит их по `slug`. `slug` после выпуска не меняется.

## Category

| Поле           | Тип           | Ограничения                              |
| -------------- | ------------- | ---------------------------------------- |
| id             | UUID          | primary key                              |
| budget_id      | UUID          | FK -> budgets.id                         |
| group_slug     | varchar(50)   | nullable, FK -> category_groups.slug     |
| name           | varchar(100)  | not null                                 |
| planned_amount | numeric(12,0) | >= 0                                     |
| created_at     | timestamp     | not null                                 |
| updated_at     | timestamp     | not null                                 |

Ограничение: уникальная пара `(budget_id, name)`.

Группа необязательна. При удалении группы из справочника `group_slug` у её категорий становится `NULL`.

## Expense

| Поле        | Тип           | Ограничения         |
| ----------- | ------------- | ------------------- |
| id          | UUID          | primary key         |
| budget_id   | UUID          | FK -> budgets.id    |
| category_id | UUID          | FK -> categories.id |
| amount      | numeric(12,0) | > 0                 |
| spent_at    | date          | not null            |
| note        | varchar(500)  | nullable            |
| created_at  | timestamp     | not null            |
| updated_at  | timestamp     | not null            |
