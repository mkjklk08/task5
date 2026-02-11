-- Пример миграции БД для хранения локалей и жанров.
-- Приложение не использует БД для случайных данных, но миграции находятся
-- в отдельной папке согласно требованиям.

CREATE TABLE IF NOT EXISTS locales (
  id SERIAL PRIMARY KEY,
  code VARCHAR(16) NOT NULL UNIQUE,
  label VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS genres (
  id SERIAL PRIMARY KEY,
  locale_code VARCHAR(16) NOT NULL,
  name VARCHAR(64) NOT NULL,
  CONSTRAINT fk_genres_locale
    FOREIGN KEY (locale_code) REFERENCES locales(code)
);


