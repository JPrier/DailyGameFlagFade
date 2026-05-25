import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/manifest.json'), 'utf8'));
const poolSize = manifest.puzzleResolver.poolVersions[0].poolSize;
const puzzleDir = path.join(root, 'content/puzzles/v1');
const errors = new Set();
const paletteAssets = new Map();

for (let index = 0; index < poolSize; index += 1) {
  const file = path.join(puzzleDir, `puzzle-${String(index).padStart(4, '0')}.json`);
  if (!fs.existsSync(file)) {
    errors.add(`missing puzzle ${file}`);
    continue;
  }
  const puzzle = JSON.parse(fs.readFileSync(file, 'utf8'));
  const answer = puzzle.extension?.answer;
  const clues = puzzle.extension?.clues;
  if (!answer?.iso2 || !answer?.iso3) errors.add(`${file}: answer needs ISO2 and ISO3`);
  if (!Array.isArray(answer?.aliases) || answer.aliases.length < 1) errors.add(`${file}: answer needs at least one alias`);
  if (!Array.isArray(clues?.dominantColors) || clues.dominantColors.length === 0) errors.add(`${file}: dominant colors cannot be empty`);
  if (!Array.isArray(puzzle.extension?.assetStages) || puzzle.extension.assetStages.length < 5) errors.add(`${file}: expected at least five asset stages`);
  if (!Array.isArray(puzzle.extension?.similarFlags) || puzzle.extension.similarFlags.length === 0) errors.add(`${file}: similar flag feedback config is required`);

  for (const stage of puzzle.extension?.assetStages ?? []) {
    const assetPath = path.join(root, stage.assetPath);
    if (!fs.existsSync(assetPath)) {
      errors.add(`${file}: missing asset ${stage.assetPath}`);
      continue;
    }
    if (stage.stage === 0) paletteAssets.set(assetPath, { assetPath: stage.assetPath, expectedColors: clues?.dominantColors?.length ?? 0 });
    const svg = fs.readFileSync(assetPath, 'utf8');
    if (!svg.includes('<path')) errors.add(`${stage.assetPath}: expected non-empty flag geometry`);
    if (/<text[\s>]/i.test(svg)) errors.add(`${stage.assetPath}: SVG must not contain visible text labels`);
    for (const forbidden of [answer.canonicalName, ...(answer.aliases ?? [])].filter((value) => String(value).trim().length >= 4)) {
      if (svg.toLowerCase().includes(String(forbidden).toLowerCase())) {
        errors.add(`${stage.assetPath}: SVG leaks answer text ${forbidden}`);
      }
    }
  }
}

for (const { assetPath, expectedColors } of paletteAssets.values()) {
  validatePaletteAsset(assetPath, expectedColors);
}

if (errors.size) {
  console.error([...errors].join('\n'));
  process.exit(1);
}

console.log(`Validated ${poolSize} Flag Fade puzzles, ${paletteAssets.size} palette UI combinations, and referenced SVG assets.`);

function validatePaletteAsset(assetPath, expectedColors) {
  const svg = fs.readFileSync(path.join(root, assetPath), 'utf8');
  if (!svg.includes('id="swatchShadow"')) errors.add(`${assetPath}: palette swatches need a shadow filter`);

  const swatches = [...svg.matchAll(/<rect\b(?=[^>]*class="palette-swatch")[^>]*>/g)].map((match) => attrsFor(match[0]));
  if (swatches.length !== expectedColors) {
    errors.add(`${assetPath}: expected ${expectedColors} separated color swatches, found ${swatches.length}`);
    return;
  }

  const boxes = swatches.map((swatch) => ({
    x: Number(swatch.x),
    y: Number(swatch.y),
    width: Number(swatch.width),
    height: Number(swatch.height),
    fill: String(swatch.fill ?? '').toLowerCase(),
    stroke: String(swatch.stroke ?? '').toLowerCase(),
    filter: String(swatch.filter ?? ''),
  }));

  const panel = { x: 18, y: 18, width: 264, height: 164, padding: 20 };
  const left = Math.min(...boxes.map((box) => box.x));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const top = Math.min(...boxes.map((box) => box.y));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  const centerX = (left + right) / 2;
  const centerY = (top + bottom) / 2;

  if (Math.abs(centerX - 150) > 0.06 || Math.abs(centerY - 100) > 0.06) {
    errors.add(`${assetPath}: palette swatches are not centered in the clue panel`);
  }
  if (left < panel.x + panel.padding - 0.1 || right > panel.x + panel.width - panel.padding + 0.1) {
    errors.add(`${assetPath}: palette swatches overflow the clue panel safe area`);
  }
  if (top < panel.y + panel.padding - 0.1 || bottom > panel.y + panel.height - panel.padding + 0.1) {
    errors.add(`${assetPath}: palette swatches overflow the clue panel vertically`);
  }

  for (let index = 1; index < boxes.length; index += 1) {
    const previous = boxes[index - 1];
    const current = boxes[index];
    if (current.x - (previous.x + previous.width) < 9.9) {
      errors.add(`${assetPath}: palette swatches are not visually separated`);
    }
  }

  for (const box of boxes) {
    if (box.fill === '#ffffff') {
      if (!box.stroke || box.stroke === '#ffffff') errors.add(`${assetPath}: white swatch needs a contrasting stroke`);
      if (box.filter !== 'url(#swatchShadow)') errors.add(`${assetPath}: white swatch needs a shadow so it remains visible`);
    }
  }
}

function attrsFor(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]));
}
