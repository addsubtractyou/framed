// Downloads the React Bits background components into components/shaders/
// when they are missing (for example on a server that was sent only our own
// code and doesn't include the backgrounds). Each file is also checked against a fixed SHA-1 hash, so the build stops
// instead of shipping code that changed upstream.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const BASE = 'https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Backgrounds';
const FILES = {
  'Aurora.jsx': '879293279360c3975b1fbdb438b5cafe11d55c77', 'Aurora.css': '8c3ad22bcf441078c0c88a3fa3661a8b9eff2765',
  'Balatro.jsx': '305081eedc1f81300e105b0fed0adf22a3750958', 'Balatro.css': '0c9863e98ae203def64733b447b9f87c331ae2b0',
  'DotGrid.jsx': 'e34a81cfc128361cf383797f6755e02080f3e0f6', 'DotGrid.css': 'fe95abcf8e874da43989f8260826d9d358276a94',
  'Galaxy.jsx': '7869eb7c37371a823d077e62b36b178a971bc3b7', 'Galaxy.css': 'aa86913cd41d55f7afe17637a928203a97b11fdb',
  'Grainient.jsx': 'd472b272d1f72f84d183fa278f71fb41b184e9a1', 'Grainient.css': '223eca04b84832d32686d9bac6bb866bab5566d3',
  'Iridescence.jsx': 'daac55dd3d5c20e773c06c846f7c7840c00a1f59', 'Iridescence.css': '5b70b171eac9f8cadc6c1429bd8bebe59c3cd590',
  'LiquidChrome.jsx': '901c5498e3702132be16c172aaaf711ac00faafa', 'LiquidChrome.css': 'c6bd1d81907122bebf6a8e4e99f20b6fb5eed664',
  'Silk.jsx': '4195fd420fceb8b8f9c9bf4baac0b667ac5f661b', 'Silk.css': '54f8af7b0060d8f93ec4268f0351289251f1c7ba',
  'Threads.jsx': '609f814f9a05b4799aa711decd5669f35845fd86', 'Threads.css': '7d67440c7c0305e0737b5080683f3e534babccbc',
  'Waves.jsx': '6d12196c0ad4acc516afe8c25a93fdb6fb43e008', 'Waves.css': '04818bc77f97c0d89e2e31f538c9d0569823d59e'
};
const dir = new URL('../components/shaders/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const [file, sha] of Object.entries(FILES)) {
  const dest = new URL(file, dir);
  if (existsSync(dest)) continue;
  const name = file.split('.')[0];
  const res = await fetch(`${BASE}/${name}/${file}`);
  if (!res.ok) throw new Error(`Could not download ${file}: ${res.status}`);
  const text = await res.text();
  const got = createHash('sha1').update(text).digest('hex');
  if (got !== sha) throw new Error(`${file} changed upstream (sha1 ${got}), not using it`);
  const note = file.endsWith('.jsx')
    ? `/*\n * ${name} background from React Bits by David Haz (https://github.com/DavidHDev/react-bits).\n * Used under the MIT + Commons Clause licence, see components/shaders/LICENSE-react-bits.md.\n * Copied unchanged except for this notice.\n */\n`
    : '';
  writeFileSync(dest, note + text);
  console.log('fetched', file);
}
