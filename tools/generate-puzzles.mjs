import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const puzzleDir = path.join(root, 'content/puzzles/v1');
const assetRoot = path.join(root, 'content/assets/v1/flag-fade');

const countries = [
  country('jp', 'country:japan', 'Japan', ['Nippon', 'Nihon', 'JP', 'JPN', 'Japanese flag'], 'JP', 'JPN', 'Asia', ['white', 'red'], true, 'none', '2:3', ['central disc'], ['central-disc']),
  country('ca', 'country:canada', 'Canada', ['CA', 'CAN', 'Canadian flag'], 'CA', 'CAN', 'North America', ['red', 'white'], true, 'vertical', '1:2', ['vertical bands', 'leaf'], ['red-white']),
  country('bd', 'country:bangladesh', 'Bangladesh', ['BD', 'BGD', 'Bangladeshi flag'], 'BD', 'BGD', 'Asia', ['green', 'red'], true, 'none', '3:5', ['central disc'], ['central-disc']),
  country('id', 'country:indonesia', 'Indonesia', ['ID', 'IDN', 'Indonesian flag'], 'ID', 'IDN', 'Asia', ['red', 'white'], false, 'horizontal', '2:3', ['horizontal bicolor'], ['red-white']),
  country('kr', 'country:south-korea', 'South Korea', ['Republic of Korea', 'Korea', 'KR', 'KOR', 'ROK'], 'KR', 'KOR', 'Asia', ['white', 'red', 'blue', 'black'], true, 'none', '2:3', ['central emblem', 'corner marks'], ['central-emblem']),
  country('br', 'country:brazil', 'Brazil', ['Brasil', 'BR', 'BRA', 'Brazilian flag'], 'BR', 'BRA', 'South America', ['green', 'yellow', 'blue', 'white'], true, 'none', '7:10', ['diamond', 'central disc'], ['central-emblem']),
  country('pw', 'country:palau', 'Palau', ['PW', 'PLW', 'Palauan flag'], 'PW', 'PLW', 'Oceania', ['blue', 'yellow'], true, 'none', '5:8', ['central disc'], ['central-disc']),
  country('fr', 'country:france', 'France', ['FR', 'FRA', 'French Republic', 'French flag'], 'FR', 'FRA', 'Europe', ['blue', 'white', 'red'], false, 'vertical', '2:3', ['vertical tricolor'], ['tricolor']),
  country('de', 'country:germany', 'Germany', ['Deutschland', 'DE', 'DEU', 'German flag'], 'DE', 'DEU', 'Europe', ['black', 'red', 'yellow'], false, 'horizontal', '3:5', ['horizontal tricolor'], ['tricolor']),
  country('us', 'country:united-states', 'United States', ['United States of America', 'USA', 'US', 'America', 'U.S.', 'U.S.A.'], 'US', 'USA', 'North America', ['red', 'white', 'blue'], true, 'horizontal', '10:19', ['horizontal stripes', 'canton', 'stars'], ['red-white-blue', 'red-white', 'canton']),
];

const fixtureIndices = new Set([431, 748]);
const reveals = [
  ['palette'],
  ['pixelated'],
  ['blurred'],
  ['major-shapes', 'emblem'],
  ['near-full'],
  ['full-flag'],
];

fs.mkdirSync(puzzleDir, { recursive: true });
fs.mkdirSync(assetRoot, { recursive: true });

for (const item of countries) {
  const dir = path.join(assetRoot, item.slug);
  fs.mkdirSync(dir, { recursive: true });
  for (let stage = 0; stage < 6; stage += 1) {
    fs.writeFileSync(path.join(dir, `stage-${stage}.svg`), svgFor(item, stage));
  }
}

for (let index = 0; index < 1000; index += 1) {
  const item = fixtureIndices.has(index) ? countries[0] : countries[index % countries.length];
  const puzzle = {
    schemaVersion: 'daily-game-puzzle.v1',
    gameId: 'flag-fade',
    puzzleId: `flag-fade-v1-${String(index).padStart(4, '0')}`,
    date: '2026-01-01',
    seed: `flag-fade-v1-${String(index).padStart(4, '0')}`,
    display: {
      title: 'Flag Fade',
      initialPrompt: 'Guess the country from the progressively clearer flag.',
    },
    extension: {
      answer: answerFor(item),
      candidateSetId: 'countries-v1',
      assetStages: Array.from({ length: 6 }, (_, stage) => ({
        stage,
        assetPath: `content/assets/v1/flag-fade/${item.slug}/stage-${stage}.svg`,
        reveals: reveals[stage],
      })),
      clues: item.clues,
      similarFlags: similarFlagsFor(item),
    },
  };
  fs.writeFileSync(path.join(puzzleDir, `puzzle-${String(index).padStart(4, '0')}.json`), `${JSON.stringify(puzzle, null, 2)}\n`);
}

function country(slug, entityId, canonicalName, aliases, iso2, iso3, continent, dominantColors, hasEmblem, stripeOrientation, aspectRatio, designFeatures, similarityGroups) {
  return {
    slug,
    entityId,
    canonicalName,
    aliases,
    iso2,
    iso3,
    continent,
    clues: { dominantColors, hasEmblem, stripeOrientation, aspectRatio, continent, designFeatures, similarityGroups },
  };
}

function answerFor(item) {
  return {
    entityId: item.entityId,
    canonicalName: item.canonicalName,
    aliases: item.aliases,
    iso2: item.iso2,
    iso3: item.iso3,
    continent: item.continent,
    clues: item.clues,
  };
}

function similarFlagsFor(item) {
  return countries
    .filter((candidate) => candidate.entityId !== item.entityId && candidate.clues.similarityGroups.some((group) => item.clues.similarityGroups.includes(group)))
    .map((candidate) => ({ entityId: candidate.entityId, similarTo: [item.entityId], reason: 'shared flag design family' }));
}

function svgFor(item, stage) {
  const content = stage === 0 ? paletteSvg(item)
    : stage === 1 ? pixelSvg(item)
      : stage === 2 ? blurredSvg(item)
        : stage === 3 ? simplifiedSvg(item)
          : stage === 4 ? nearFullSvg(item)
            : fullFlagSvg(item);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" role="img" aria-label="Obscured flag clue stage ${stage}">
  <rect width="300" height="200" fill="#f3f5f6"/>
  ${content}
  <path d="M1 1 H299 V199 H1 Z" fill="none" stroke="#263238" stroke-width="2" opacity="0.16"/>
</svg>
`;
}

function paletteSvg(item) {
  const colors = item.clues.dominantColors.map(colorValue);
  const stripeWidth = 300 / colors.length;
  return colors.map((color, index) => `<rect x="${index * stripeWidth}" y="0" width="${stripeWidth + 1}" height="200" fill="${color}" opacity="0.68"/>`).join('\n  ');
}

function pixelSvg(item) {
  const colors = item.clues.dominantColors.map(colorValue);
  const cells = [];
  for (let y = 0; y < 5; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const color = colors[(x + y + hash(item.slug)) % colors.length];
      cells.push(`<rect x="${x * 37.5}" y="${y * 40}" width="38" height="41" fill="${color}" opacity="${0.55 + ((x + y) % 3) * 0.12}"/>`);
    }
  }
  return cells.join('\n  ');
}

function blurredSvg(item) {
  return `<filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
  <g filter="url(#soft)" opacity="0.88">${fullFlagSvg(item)}</g>`;
}

function simplifiedSvg(item) {
  if (item.slug === 'jp') return `<rect width="300" height="200" fill="#ffffff"/><circle cx="150" cy="100" r="46" fill="#bc002d" opacity="0.78"/>`;
  if (item.slug === 'bd') return `<rect width="300" height="200" fill="#006a4e"/><circle cx="138" cy="100" r="48" fill="#f42a41" opacity="0.78"/>`;
  if (item.slug === 'pw') return `<rect width="300" height="200" fill="#4aadd6"/><circle cx="132" cy="100" r="48" fill="#ffde00" opacity="0.82"/>`;
  if (item.clues.stripeOrientation === 'vertical') return verticalBands(item.clues.dominantColors.map(colorValue));
  if (item.clues.stripeOrientation === 'horizontal') return horizontalBands(item.clues.dominantColors.map(colorValue));
  return `<g opacity="0.82">${fullFlagSvg(item)}</g>`;
}

function nearFullSvg(item) {
  return `<g opacity="0.9">${fullFlagSvg(item)}</g><rect width="300" height="200" fill="#ffffff" opacity="0.08"/>`;
}

function fullFlagSvg(item) {
  switch (item.slug) {
    case 'jp':
      return `<rect width="300" height="200" fill="#ffffff"/><circle cx="150" cy="100" r="54" fill="#bc002d"/>`;
    case 'ca':
      return `<rect width="300" height="200" fill="#ffffff"/><rect width="75" height="200" fill="#d52b1e"/><rect x="225" width="75" height="200" fill="#d52b1e"/><path d="M150 44 L162 78 L196 68 L174 96 L196 118 L162 112 L150 156 L138 112 L104 118 L126 96 L104 68 L138 78 Z" fill="#d52b1e"/>`;
    case 'bd':
      return `<rect width="300" height="200" fill="#006a4e"/><circle cx="138" cy="100" r="56" fill="#f42a41"/>`;
    case 'id':
      return `<rect width="300" height="100" fill="#ff0000"/><rect y="100" width="300" height="100" fill="#ffffff"/>`;
    case 'kr':
      return `<rect width="300" height="200" fill="#ffffff"/><circle cx="150" cy="100" r="38" fill="#cd2e3a"/><path d="M112 100 A38 38 0 0 0 188 100 A19 19 0 0 1 150 100 A19 19 0 0 0 112 100" fill="#0047a0"/><g stroke="#111" stroke-width="8"><path d="M62 44 l36 24"/><path d="M52 60 l36 24"/><path d="M212 44 l36 -24"/><path d="M222 60 l36 -24"/><path d="M62 156 l36 -24"/><path d="M212 156 l36 24"/></g>`;
    case 'br':
      return `<rect width="300" height="200" fill="#009b3a"/><path d="M150 28 L270 100 L150 172 L30 100 Z" fill="#ffdf00"/><circle cx="150" cy="100" r="48" fill="#002776"/><path d="M106 88 C136 76 170 80 198 102" fill="none" stroke="#ffffff" stroke-width="8"/>`;
    case 'pw':
      return `<rect width="300" height="200" fill="#4aadd6"/><circle cx="126" cy="100" r="54" fill="#ffde00"/>`;
    case 'fr':
      return `<rect width="100" height="200" fill="#0055a4"/><rect x="100" width="100" height="200" fill="#ffffff"/><rect x="200" width="100" height="200" fill="#ef4135"/>`;
    case 'de':
      return `<rect width="300" height="66.7" fill="#000000"/><rect y="66.7" width="300" height="66.7" fill="#dd0000"/><rect y="133.4" width="300" height="66.6" fill="#ffce00"/>`;
    case 'us':
      return `${Array.from({ length: 13 }, (_, index) => `<rect y="${index * (200 / 13)}" width="300" height="${200 / 13 + 0.4}" fill="${index % 2 === 0 ? '#b22234' : '#ffffff'}"/>`).join('')}<rect width="120" height="107.7" fill="#3c3b6e"/>${Array.from({ length: 20 }, (_, index) => `<circle cx="${14 + (index % 5) * 21}" cy="${14 + Math.floor(index / 5) * 22}" r="3" fill="#ffffff"/>`).join('')}`;
    default:
      return paletteSvg(item);
  }
}

function verticalBands(colors) {
  const width = 300 / colors.length;
  return colors.map((color, index) => `<rect x="${index * width}" y="0" width="${width + 1}" height="200" fill="${color}"/>`).join('');
}

function horizontalBands(colors) {
  const height = 200 / colors.length;
  return colors.map((color, index) => `<rect x="0" y="${index * height}" width="300" height="${height + 1}" fill="${color}"/>`).join('');
}

function colorValue(name) {
  return {
    black: '#111111',
    blue: '#1f5da8',
    green: '#07805d',
    red: '#c73535',
    white: '#ffffff',
    yellow: '#f0c84b',
  }[name] ?? '#999999';
}

function hash(value) {
  let out = 0;
  for (const char of value) out = (out * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(out);
}
