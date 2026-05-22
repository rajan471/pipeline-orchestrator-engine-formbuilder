import type { Config } from 'tailwindcss';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

export default {
  content: [
    resolve(here, 'index.html'),
    resolve(here, 'src/**/*.{ts,tsx}'),
  ],
  prefix: 'fb-',
  theme: { extend: {} },
} satisfies Config;
