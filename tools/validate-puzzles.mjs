import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/manifest.json'), 'utf8'));
const poolSize = manifest.puzzleResolver.poolVersions[0].poolSize;
const puzzleDir = path.join(root, 'content/puzzles/v1');
const errors = new Set();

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

if (errors.size) {
  console.error([...errors].join('\n'));
  process.exit(1);
}

console.log(`Validated ${poolSize} Flag Fade puzzles and referenced SVG assets.`);
