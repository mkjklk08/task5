const { fakerRU, fakerEN_US } = require('@faker-js/faker');

// Конфигурация локалей. Здесь можно добавить новые языки, не меняя основной код.
// Регион-специфичные данные (жанры, слова для названий) вынесены сюда.
const LOCALES = {
  ru_RU: {
    code: 'ru_RU',
    label: 'Russian (RU)',
    faker: fakerRU,
    singleLabel: 'Сингл',
    reviewPhrases: [
      'Отличная аранжировка и запоминающийся припев.',
      'Звучит свежо и современно, хочется переслушивать.',
      'Интересное сочетание ритма и мелодии.',
      'Трек создаёт атмосферу живого выступления.',
    ],
    songTitleWords: [
      'Тихий',
      'Громкий',
      'Ночной',
      'Город',
      'Сердце',
      'Ветер',
      'Дорога',
      'Мост',
      'Ритм',
      'Свет',
      'Тени',
      'Пульс',
      'Море',
      'Голос',
      'Огонь',
      'Снег',
      'Память',
    ],
    genres: [
      'Поп',
      'Рок',
      'Инди',
      'Хип-хоп',
      'Электроника',
      'Джаз',
      'Фолк',
      'Альтернатива',
      'Метал',
      'Ло-фай',
    ],
  },
  en_US: {
    code: 'en_US',
    label: 'English (US)',
    faker: fakerEN_US,
    singleLabel: 'Single',
    reviewPhrases: [
      'Great arrangement with a memorable hook.',
      'Fresh and modern sound that invites replays.',
      'Interesting balance between rhythm and melody.',
      'Feels like a live performance in a small club.',
    ],
    songTitleWords: [
      'Midnight',
      'City',
      'Heart',
      'Ocean',
      'Road',
      'Lights',
      'Shadows',
      'Fire',
      'Memory',
      'Echo',
      'Sky',
      'River',
      'Silent',
      'Neon',
      'Dreams',
    ],
    genres: [
      'Pop',
      'Rock',
      'Indie',
      'Hip-Hop',
      'Electronic',
      'Jazz',
      'Folk',
      'Alternative',
      'Metal',
      'Lo-fi',
    ],
  },
};

function getLocaleConfig(code) {
  return LOCALES[code] || LOCALES.en_US;
}

module.exports = {
  LOCALES,
  getLocaleConfig,
};

