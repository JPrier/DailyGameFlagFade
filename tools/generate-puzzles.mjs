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
  country('pw', 'country:palau', 'Palau', ['PW', 'PLW', 'Palauan flag'], 'PW', 'PLW', 'Oceania', ['blue', 'yellow'], true, 'none', '5:8', ['central disc'], ['central-disc', 'blue-yellow']),
  country('fr', 'country:france', 'France', ['FR', 'FRA', 'French Republic', 'French flag'], 'FR', 'FRA', 'Europe', ['blue', 'white', 'red'], false, 'vertical', '2:3', ['vertical tricolor'], ['tricolor']),
  country('de', 'country:germany', 'Germany', ['Deutschland', 'DE', 'DEU', 'German flag'], 'DE', 'DEU', 'Europe', ['black', 'red', 'yellow'], false, 'horizontal', '3:5', ['horizontal tricolor'], ['tricolor']),
  country('us', 'country:united-states', 'United States', ['United States of America', 'USA', 'US', 'America', 'U.S.', 'U.S.A.'], 'US', 'USA', 'North America', ['red', 'white', 'blue'], true, 'horizontal', '10:19', ['horizontal stripes', 'canton', 'stars'], ['red-white-blue', 'red-white', 'canton']),
  country('gb', 'country:united-kingdom', 'United Kingdom', ['UK', 'GB', 'GBR', 'Great Britain', 'Britain', 'Union Jack'], 'GB', 'GBR', 'Europe', ['blue', 'white', 'red'], false, 'cross', '1:2', ['crosses', 'diagonal cross'], ['red-white-blue', 'cross', 'canton']),
  country('it', 'country:italy', 'Italy', ['Italia', 'IT', 'ITA', 'Italian flag'], 'IT', 'ITA', 'Europe', ['green', 'white', 'red'], false, 'vertical', '2:3', ['vertical tricolor'], ['tricolor']),
  country('es', 'country:spain', 'Spain', ['Espana', 'España', 'ES', 'ESP', 'Spanish flag'], 'ES', 'ESP', 'Europe', ['red', 'yellow'], true, 'horizontal', '2:3', ['horizontal triband', 'coat of arms'], ['red-yellow', 'horizontal-triband']),
  country('mx', 'country:mexico', 'Mexico', ['México', 'MX', 'MEX', 'Mexican flag'], 'MX', 'MEX', 'North America', ['green', 'white', 'red'], true, 'vertical', '4:7', ['vertical tricolor', 'central emblem'], ['tricolor', 'central-emblem']),
  country('in', 'country:india', 'India', ['Bharat', 'IN', 'IND', 'Indian flag'], 'IN', 'IND', 'Asia', ['orange', 'white', 'green', 'blue'], true, 'horizontal', '2:3', ['horizontal tricolor', 'central wheel'], ['horizontal-tricolor', 'central-emblem']),
  country('cn', 'country:china', 'China', ['People\'s Republic of China', 'PRC', 'CN', 'CHN', 'Chinese flag'], 'CN', 'CHN', 'Asia', ['red', 'yellow'], true, 'none', '2:3', ['stars', 'canton'], ['red-yellow', 'stars']),
  country('au', 'country:australia', 'Australia', ['AU', 'AUS', 'Australian flag'], 'AU', 'AUS', 'Oceania', ['blue', 'white', 'red'], true, 'canton', '1:2', ['canton', 'stars'], ['red-white-blue', 'canton', 'stars']),
  country('za', 'country:south-africa', 'South Africa', ['RSA', 'ZA', 'ZAF', 'South African flag'], 'ZA', 'ZAF', 'Africa', ['green', 'yellow', 'black', 'white', 'red', 'blue'], false, 'none', '2:3', ['y-shape', 'multicolor'], ['multicolor', 'red-white-blue']),
  country('ng', 'country:nigeria', 'Nigeria', ['NG', 'NGA', 'Nigerian flag'], 'NG', 'NGA', 'Africa', ['green', 'white'], false, 'vertical', '1:2', ['vertical triband'], ['green-white', 'vertical-triband', 'tricolor']),
  country('se', 'country:sweden', 'Sweden', ['Sverige', 'SE', 'SWE', 'Swedish flag'], 'SE', 'SWE', 'Europe', ['blue', 'yellow'], false, 'cross', '5:8', ['nordic cross'], ['blue-yellow', 'cross', 'nordic-cross']),
  country('no', 'country:norway', 'Norway', ['Norge', 'NO', 'NOR', 'Norwegian flag'], 'NO', 'NOR', 'Europe', ['red', 'white', 'blue'], false, 'cross', '8:11', ['nordic cross'], ['red-white-blue', 'cross', 'nordic-cross']),
  country('ch', 'country:switzerland', 'Switzerland', ['Swiss Confederation', 'CH', 'CHE', 'Swiss flag'], 'CH', 'CHE', 'Europe', ['red', 'white'], false, 'cross', '1:1', ['centered cross'], ['red-white', 'cross']),
  country('tr', 'country:turkey', 'Turkey', ['Türkiye', 'Turkiye', 'TR', 'TUR', 'Turkish flag'], 'TR', 'TUR', 'Asia', ['red', 'white'], true, 'none', '2:3', ['crescent', 'star'], ['red-white', 'stars']),
  country('ar', 'country:argentina', 'Argentina', ['AR', 'ARG', 'Argentine flag'], 'AR', 'ARG', 'South America', ['blue', 'white', 'yellow'], true, 'horizontal', '5:8', ['horizontal triband', 'central sun'], ['horizontal-triband', 'central-emblem']),
  country('ke', 'country:kenya', 'Kenya', ['KE', 'KEN', 'Kenyan flag'], 'KE', 'KEN', 'Africa', ['black', 'red', 'green', 'white'], true, 'horizontal', '2:3', ['horizontal tricolor', 'central shield'], ['horizontal-tricolor', 'central-emblem']),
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
    palette: paletteFor(slug),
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
  const colors = item.palette;
  const panel = { x: 18, y: 18, width: 264, height: 164, radius: 16 };
  const innerPadding = 20;
  const gap = colors.length >= 5 ? 10 : 14;
  const availableWidth = panel.width - innerPadding * 2;
  const swatchSize = Math.min(54, Math.max(24, (availableWidth - (colors.length - 1) * gap) / colors.length));
  const totalWidth = colors.length * swatchSize + (colors.length - 1) * gap;
  const startX = panel.x + (panel.width - totalWidth) / 2;
  const y = panel.y + (panel.height - swatchSize) / 2;
  const swatches = colors.map((color, index) => {
    const x = startX + index * (swatchSize + gap);
    return `<rect class="palette-swatch" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${swatchSize.toFixed(2)}" height="${swatchSize.toFixed(2)}" rx="8" fill="${color}" stroke="#263238" stroke-width="1.5" stroke-opacity="${isWhite(color) ? '0.34' : '0.18'}" filter="url(#swatchShadow)"/>`;
  }).join('\n  ');
  return `<defs><filter id="swatchShadow" x="-18%" y="-18%" width="136%" height="136%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#263238" flood-opacity="0.24"/></filter></defs>
  <rect x="${panel.x}" y="${panel.y}" width="${panel.width}" height="${panel.height}" rx="${panel.radius}" fill="#ffffff" stroke="#d7dde0" stroke-width="2"/>
  ${swatches}`;
}

function isWhite(color) {
  return color.toLowerCase() === '#ffffff' || color.toLowerCase() === '#fff';
}

function pixelSvg(item) {
  const colors = item.palette;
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
    case 'gb':
      return `<rect width="300" height="200" fill="#012169"/><path d="M0 0 L300 200 M300 0 L0 200" stroke="#ffffff" stroke-width="42"/><path d="M0 0 L300 200 M300 0 L0 200" stroke="#c8102e" stroke-width="22"/><path d="M150 0 V200 M0 100 H300" stroke="#ffffff" stroke-width="66"/><path d="M150 0 V200 M0 100 H300" stroke="#c8102e" stroke-width="38"/>`;
    case 'it':
      return `<rect width="100" height="200" fill="#009246"/><rect x="100" width="100" height="200" fill="#ffffff"/><rect x="200" width="100" height="200" fill="#ce2b37"/>`;
    case 'es':
      return `<rect width="300" height="200" fill="#aa151b"/><rect y="50" width="300" height="100" fill="#f1bf00"/><circle cx="84" cy="100" r="22" fill="#aa151b" opacity="0.72"/>`;
    case 'mx':
      return `<rect width="100" height="200" fill="#006847"/><rect x="100" width="100" height="200" fill="#ffffff"/><rect x="200" width="100" height="200" fill="#ce1126"/><circle cx="150" cy="100" r="24" fill="#8c6239" opacity="0.75"/><path d="M132 112 C146 92 162 92 174 112" fill="none" stroke="#006847" stroke-width="7"/>`;
    case 'in':
      return `<rect width="300" height="66.67" fill="#ff9933"/><rect y="66.67" width="300" height="66.67" fill="#ffffff"/><rect y="133.34" width="300" height="66.66" fill="#138808"/><circle cx="150" cy="100" r="22" fill="none" stroke="#000080" stroke-width="4"/><g stroke="#000080" stroke-width="2">${Array.from({ length: 12 }, (_, index) => `<path d="M150 100 L${150 + 22 * Math.cos((index * Math.PI) / 6)} ${100 + 22 * Math.sin((index * Math.PI) / 6)}"/>`).join('')}</g>`;
    case 'cn':
      return `<rect width="300" height="200" fill="#de2910"/><path d="M48 32 L56 56 L82 56 L61 72 L69 96 L48 82 L27 96 L35 72 L14 56 L40 56 Z" fill="#ffde00"/><g fill="#ffde00"><circle cx="104" cy="34" r="8"/><circle cx="124" cy="58" r="8"/><circle cx="124" cy="92" r="8"/><circle cx="104" cy="116" r="8"/></g>`;
    case 'au':
      return `<rect width="300" height="200" fill="#00008b"/><g transform="scale(.48)">${fullFlagSvg({ slug: 'gb' })}</g><g fill="#ffffff"><circle cx="218" cy="52" r="8"/><circle cx="246" cy="94" r="7"/><circle cx="205" cy="128" r="9"/><circle cx="260" cy="150" r="7"/><circle cx="154" cy="154" r="12"/></g>`;
    case 'za':
      return `<rect width="300" height="200" fill="#de3831"/><rect y="100" width="300" height="100" fill="#002395"/><path d="M0 0 L142 100 L0 200 Z" fill="#000000"/><path d="M0 0 L158 100 L0 200" fill="none" stroke="#ffb81c" stroke-width="56"/><path d="M0 0 L158 100 L0 200" fill="none" stroke="#007a4d" stroke-width="36"/><path d="M0 0 L300 0 M0 200 L300 200" stroke="#ffffff" stroke-width="0"/><path d="M82 74 H300 V126 H82" fill="none" stroke="#ffffff" stroke-width="34"/><path d="M88 84 H300 V116 H88" fill="none" stroke="#007a4d" stroke-width="18"/>`;
    case 'ng':
      return `<rect width="100" height="200" fill="#008751"/><rect x="100" width="100" height="200" fill="#ffffff"/><rect x="200" width="100" height="200" fill="#008751"/>`;
    case 'se':
      return `<rect width="300" height="200" fill="#006aa7"/><rect x="86" width="32" height="200" fill="#fecc00"/><rect y="84" width="300" height="32" fill="#fecc00"/>`;
    case 'no':
      return `<rect width="300" height="200" fill="#ba0c2f"/><rect x="86" width="48" height="200" fill="#ffffff"/><rect y="76" width="300" height="48" fill="#ffffff"/><rect x="98" width="24" height="200" fill="#00205b"/><rect y="88" width="300" height="24" fill="#00205b"/>`;
    case 'ch':
      return `<rect width="300" height="200" fill="#ff0000"/><rect x="132" y="45" width="36" height="110" fill="#ffffff"/><rect x="95" y="82" width="110" height="36" fill="#ffffff"/>`;
    case 'tr':
      return `<rect width="300" height="200" fill="#e30a17"/><circle cx="124" cy="100" r="48" fill="#ffffff"/><circle cx="140" cy="100" r="38" fill="#e30a17"/><path d="M190 76 L198 96 L220 96 L202 108 L210 130 L190 116 L170 130 L178 108 L160 96 L182 96 Z" fill="#ffffff"/>`;
    case 'ar':
      return `<rect width="300" height="66.67" fill="#75aadb"/><rect y="66.67" width="300" height="66.67" fill="#ffffff"/><rect y="133.34" width="300" height="66.66" fill="#75aadb"/><circle cx="150" cy="100" r="18" fill="#f6b40e"/>`;
    case 'ke':
      return `<rect width="300" height="200" fill="#006600"/><rect width="300" height="62" fill="#000000"/><rect y="69" width="300" height="62" fill="#bb0000"/><rect y="62" width="300" height="7" fill="#ffffff"/><rect y="131" width="300" height="7" fill="#ffffff"/><ellipse cx="150" cy="100" rx="24" ry="44" fill="#bb0000" stroke="#ffffff" stroke-width="6"/><path d="M150 58 V142" stroke="#000000" stroke-width="5"/>`;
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
    orange: '#ff9933',
  }[name] ?? '#999999';
}

function paletteFor(slug) {
  return {
    jp: ['#ffffff', '#bc002d'],
    ca: ['#d52b1e', '#ffffff'],
    bd: ['#006a4e', '#f42a41'],
    id: ['#ff0000', '#ffffff'],
    kr: ['#ffffff', '#cd2e3a', '#0047a0', '#111111'],
    br: ['#009b3a', '#ffdf00', '#002776', '#ffffff'],
    pw: ['#4aadd6', '#ffde00'],
    fr: ['#0055a4', '#ffffff', '#ef4135'],
    de: ['#000000', '#dd0000', '#ffce00'],
    us: ['#b22234', '#ffffff', '#3c3b6e'],
    gb: ['#012169', '#ffffff', '#c8102e'],
    it: ['#009246', '#ffffff', '#ce2b37'],
    es: ['#aa151b', '#f1bf00'],
    mx: ['#006847', '#ffffff', '#ce1126'],
    in: ['#ff9933', '#ffffff', '#138808', '#000080'],
    cn: ['#de2910', '#ffde00'],
    au: ['#00008b', '#ffffff', '#ff0000'],
    za: ['#007a4d', '#ffb81c', '#000000', '#ffffff', '#de3831', '#002395'],
    ng: ['#008751', '#ffffff'],
    se: ['#006aa7', '#fecc00'],
    no: ['#ba0c2f', '#ffffff', '#00205b'],
    ch: ['#ff0000', '#ffffff'],
    tr: ['#e30a17', '#ffffff'],
    ar: ['#75aadb', '#ffffff', '#f6b40e'],
    ke: ['#000000', '#bb0000', '#006600', '#ffffff'],
  }[slug] ?? ['#999999'];
}

function hash(value) {
  let out = 0;
  for (const char of value) out = (out * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(out);
}
