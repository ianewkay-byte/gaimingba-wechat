const { CHAR, SURNAME, NAME_LIST, COMMON_CHARS } = require('./data');

const COMMON = new Set(COMMON_CHARS);
const TONE_1 = 'āēīōūǖĀĒĪŌŪǕ';
const TONE_2 = 'áéíóúǘÁÉÍÓÚǗ';
const TONE_3 = 'ǎěǐǒǔǚǍĚǏǑǓǙ';
const TONE_4 = 'àèìòùǜÀÈÌÒÙǛ';
const TONE_NAMES = ['轻声', '阴平', '阳平', '上声', '去声'];

function toneOf(pinyin) {
  for (let i = 0; i < pinyin.length; i++) {
    const ch = pinyin[i];
    if (TONE_1.includes(ch)) return 1;
    if (TONE_2.includes(ch)) return 2;
    if (TONE_3.includes(ch)) return 3;
    if (TONE_4.includes(ch)) return 4;
  }
  return 0;
}

function initialOf(pinyin) {
  const plain = pinyin
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/g, 'v');
  if (plain.startsWith('zh') || plain.startsWith('ch') || plain.startsWith('sh')) {
    return plain.slice(0, 2);
  }
  return plain.slice(0, 1);
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function scoreName(seed, profile) {
  const chars = seed.n.split('').map((c) => CHAR[c]).filter(Boolean);
  const surnameChars = profile.surname.split('').map((c) => SURNAME[c] || { p: '', t: 2, s: 10 });
  const matchedStyle = (profile.styles || []).find((style) => seed.tags.includes(style));

  const meaningScore = 32 + (matchedStyle ? 8 : 3);

  const tones = surnameChars.map((x) => x.t || toneOf(x.p)).concat(chars.map((c) => toneOf(c.p)));
  const distinct = new Set(tones).size;
  const initials = surnameChars.map((x) => x.p).filter(Boolean).map(initialOf).concat(chars.map((c) => initialOf(c.p)));
  let sameInitial = 0;
  for (let i = 1; i < initials.length; i++) {
    if (initials[i] && initials[i] === initials[i - 1]) sameInitial += 1;
  }
  const soundScore = clamp(12 + (distinct >= 3 ? 8 : distinct === 2 ? 5 : 1) - sameInitial * 3, 0, 25);

  const commonCount = chars.filter((c) => COMMON.has(c.c)).length;
  const uniqueScore = commonCount === 0 ? 15 : commonCount === 1 ? 9 : 4;

  const genderScore = profile.gender === 'n' || seed.g === 'n' || seed.g === profile.gender ? 10 : 0;

  const currentHits = profile.mode === 'adult' && profile.currentName
    ? chars.filter((c) => profile.currentName.includes(c.c))
    : [];
  const carryScore = currentHits.length ? 20 : 0;

  const total = Math.min(100, Math.round(meaningScore + soundScore + uniqueScore + genderScore + carryScore));
  const grade = total >= 88 ? '上佳' : total >= 82 ? '佳选' : total >= 76 ? '优选' : '可参考';

  const tags = [];
  if (matchedStyle) tags.push(matchedStyle);
  else if (seed.tags[0]) tags.push(seed.tags[0]);
  if (soundScore >= 20) tags.push('音律清朗');
  if (commonCount === 0) tags.push('少见');
  if (carryScore) tags.push('承旧名');
  const finalTags = Array.from(new Set(tags)).slice(0, 3);

  const reasons = [];
  reasons.push(matchedStyle ? `气质${matchedStyle}` : `字义温润`);
  if (soundScore >= 20) reasons.push('音律有起伏');
  if (commonCount === 0) reasons.push('用字少见');
  if (carryScore) reasons.push('承旧名一字');

  const surnamePinyin = surnameChars.map((x) => x.p).filter(Boolean);
  const pinyin = surnamePinyin.concat(chars.map((c) => c.p)).join(' ');
  const pinyinGiven = chars.map((c) => c.p).join(' ');

  const breakdown = [
    { label: '字义', value: Math.round(meaningScore), max: 40 },
    { label: '音律', value: Math.round(soundScore), max: 25 },
    { label: '独特', value: uniqueScore, max: 15 },
    { label: '气质', value: genderScore, max: 10 },
  ];
  if (carryScore) breakdown.push({ label: '承旧', value: carryScore, max: 20 });

  return {
    n: seed.n,
    full: profile.surname + seed.n,
    surname: profile.surname,
    pinyin,
    pinyinGiven,
    chars,
    tags: finalTags,
    meaning: seed.m,
    gender: seed.g,
    total,
    grade,
    reason: reasons.join('，') + '。',
    breakdown: breakdown.map((row) => ({
      ...row,
      percent: Math.round((row.value / row.max) * 100),
    })),
    tune: {
      tones: tones.map((t) => TONE_NAMES[t] || '轻声'),
      line: tones.map((t) => TONE_NAMES[t] || '轻声').join(' · '),
      distinct,
    },
  };
}

function generateNames(profile, batch = 0) {
  const banned = new Set((profile.banned || '').split('').filter(Boolean));
  const current = new Set((profile.currentName || '').split('').filter(Boolean));

  const pool = NAME_LIST.filter((seed) => {
    if (profile.gender === 'm' && seed.g === 'f') return false;
    if (profile.gender === 'f' && seed.g === 'm') return false;
    if (seed.n.split('').some((c) => banned.has(c))) return false;
    if (profile.mode === 'adult' && current.size && seed.n === profile.currentName) return false;
    return seed.n.split('').every((c) => CHAR[c]);
  });

  const scored = pool.map((seed) => scoreName(seed, profile));
  scored.sort((a, b) => (b.total - a.total) || a.full.localeCompare(b.full));

  const unique = [];
  const seen = new Set();
  scored.forEach((item) => {
    if (!seen.has(item.n)) {
      seen.add(item.n);
      unique.push(item);
    }
  });

  const size = Math.min(12, unique.length);
  const offset = unique.length ? (batch * 10) % unique.length : 0;
  const list = [];
  for (let i = 0; i < size; i++) list.push(unique[(offset + i) % unique.length]);

  return { list, total: unique.length, batch };
}

function getSeed(name) {
  return NAME_LIST.find((seed) => seed.n === name) || null;
}

function scoreFavorite(name, profile) {
  const seed = getSeed(name);
  return seed ? scoreName(seed, profile) : null;
}

function summarize(list) {
  if (!list.length) return { meaning: 0, sound: 0, unique: 0, headline: '字义温润，音律自然' };
  const avg = (key) => Math.round(list.reduce((sum, item) => {
    const row = item.breakdown.find((b) => b.label === key);
    return sum + (row ? (row.value / row.max) * 100 : 0);
  }, 0) / list.length);
  const meaning = avg('字义');
  const sound = avg('音律');
  const unique = avg('独特');
  let headline = '字义温润，音律自然';
  if (sound >= 82 && meaning >= 85) headline = '字义清雅，音律有起伏';
  else if (unique >= 80) headline = '用字少见，气质鲜明';
  else if (meaning >= 85) headline = '意蕴温润，气质贴合';
  return { meaning, sound, unique, headline };
}

module.exports = {
  scoreName,
  generateNames,
  getSeed,
  scoreFavorite,
  summarize,
};
