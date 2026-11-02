import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const manifestURL = import.meta.resolve('astro/package.json');
const manifest = JSON.parse(readFileSync(new URL(manifestURL), 'utf8'));
export const astroCLI = fileURLToPath(new URL(manifest.bin.astro, manifestURL));
