const express = require('express');
const cors = require('cors');
const seedrandom = require('seedrandom');
const { getLocaleConfig } = require('./locales');

const app = express();
app.use(cors());

// Вспомогательные функции для локализованных названий и жанров
function randomArrayItem(faker, arr) {
  return arr[faker.number.int({ min: 0, max: arr.length - 1 })];
}

function generateSongTitle(faker, localeConfig) {
  const words = [];
  const count = faker.number.int({ min: 2, max: 3 });
  for (let i = 0; i < count; i++) {
    words.push(randomArrayItem(faker, localeConfig.songTitleWords));
  }
  const unique = [...new Set(words)];
  return unique.join(' ');
}

function generateGenre(faker, localeConfig) {
  return randomArrayItem(faker, localeConfig.genres);
}

// Генерация короткого "отзыва" о треке без lorem ipsum
function generateReview(faker, localeConfig) {
  const phrase =
    localeConfig.reviewPhrases[
      Math.floor(faker.number.int({ min: 0, max: localeConfig.reviewPhrases.length - 1 }))
    ];
  const moodWord = generateGenre(faker, localeConfig);
  const bpm = faker.number.int({ min: 80, max: 140 });
  return `${phrase} ${moodWord} · ${bpm} BPM.`;
}

// Генерация условно-поэтического текста вместо lorem ipsum
function generateLyrics(faker) {
  const lines = [];
  const lineCount = 3;
  for (let i = 0; i < lineCount; i++) {
    const words = [];
    const wordCount = faker.number.int({ min: 4, max: 8 });
    for (let j = 0; j < wordCount; j++) {
      words.push(faker.word.sample());
    }
    lines.push(words.join(' '));
  }
  return lines.join('\n');
}

// Небольшой генератор "мелодии" на основе сида, чтобы трек был воспроизводимым
function generateNotes(songRng) {
  const baseScale = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88]; // C мажор
  const notes = [];
  const length = 8;
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(songRng() * baseScale.length);
    const octaveShift = songRng() > 0.6 ? 2 : 1;
    notes.push(baseScale[idx] * octaveShift);
  }
  return notes;
}

app.get('/api/songs', (req, res) => {
  const { seed = '1', locale = 'en_US', page = 1, likes = 0 } = req.query;
  const itemsPerPage = 15;
  const pageNumber = parseInt(page, 10) || 1;
  const avgLikes = parseFloat(likes) || 0;

  const localeConfig = getLocaleConfig(locale);
  const faker = localeConfig.faker;

  const songs = [];

  for (let i = 0; i < itemsPerPage; i++) {
    const index = (pageNumber - 1) * itemsPerPage + i;

    // Сид для конкретной песни (контент): seed + locale + page + index,
    // чтобы разные языки давали независимые наборы песен
    const songSeed = `${seed}-${locale}-${pageNumber}-${index}`;
    const songRng = seedrandom(songSeed);

    // Фейкер дополнительно сидируем от детерминированного значения
    faker.seed(Math.abs(songRng.int32()));

    const title = generateSongTitle(faker, localeConfig);
    const artist = faker.person.fullName();
    const album = songRng() > 0.3 ? faker.music.album() : localeConfig.singleLabel;

    // Сид для лайков (отдельный генератор, зависящий только от seed+page+index, но не от avgLikes)
    const likesRng = seedrandom(`${songSeed}-likes`);
    const fractional = avgLikes % 1;
    const base = Math.floor(avgLikes);
    const finalLikes = base + (likesRng() < fractional ? 1 : 0);

    const notes = generateNotes(songRng);
    const colorHue = songRng() * 360;
    const color = `linear-gradient(135deg, hsl(${colorHue}, 70%, 65%), hsl(${(colorHue + 40) % 360}, 70%, 80%))`;

    songs.push({
      id: index + 1,
      title,
      artist,
      album,
      genre: generateGenre(faker, localeConfig),
      likes: finalLikes,
      notes,
      color,
      lyrics: generateLyrics(faker),
      review: generateReview(faker, localeConfig),
    });
  }

  res.json(songs);
});

app.listen(3001);