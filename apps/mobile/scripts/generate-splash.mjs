import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { __iconData } from 'lucide-react/dist/esm/icons/heart-handshake.mjs';

const iconPath = __iconData.node[0][1].d;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <g transform="translate(123 257) scale(2.5)" fill="none" stroke="#232a31" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPath}"/></g>
  <text x="197" y="303" fill="#232a31" font-family="Segoe UI, Helvetica Neue, sans-serif" font-size="51" font-weight="700" letter-spacing="-1.5">temuramah<tspan fill="#f4cf69">.</tspan></text>
</svg>`;

await mkdir(new URL('../assets/', import.meta.url), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(new URL('../assets/splash.png', import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ''));
