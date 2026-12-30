import type { CoverTheme } from '../types/domain';

const THEME_PALETTES: Record<
  CoverTheme,
  { bg1: string; bg2: string; accent: string; ink: string; sub: string; band: string }
> = {
  emerald: {
    bg1: '#153b37',
    bg2: '#0b211f',
    accent: '#c5a059',
    ink: '#faf6ee',
    sub: '#e3d2ab',
    band: '#0f2c29',
  },
  navy: {
    bg1: '#1b2f4a',
    bg2: '#0d1828',
    accent: '#cfa963',
    ink: '#f8f5ef',
    sub: '#d7c6a2',
    band: '#122238',
  },
  burgundy: {
    bg1: '#5a2226',
    bg2: '#311013',
    accent: '#d5b26e',
    ink: '#fbf6ed',
    sub: '#e7d5b0',
    band: '#43181c',
  },
  obsidian: {
    bg1: '#2a2723',
    bg2: '#141210',
    accent: '#c5a059',
    ink: '#faf6ee',
    sub: '#dfd0af',
    band: '#1d1b18',
  },
  slate: {
    bg1: '#2d3f42',
    bg2: '#162224',
    accent: '#d2ae66',
    ink: '#f8f6f0',
    sub: '#dce0dc',
    band: '#202e30',
  },
};

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapArabicTitle(title: string, maxChars = 15): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

const coverCache = new Map<string, string>();

export function generateBookCoverSvg(params: {
  title: string;
  subtitle: string;
  author: string;
  category: string;
  year: number;
  theme: CoverTheme;
}): string {
  const key = `${params.title}|${params.theme}|${params.year}`;
  const cached = coverCache.get(key);
  if (cached) return cached;

  const p = THEME_PALETTES[params.theme];
  const titleLines = wrapArabicTitle(params.title, 15);
  const subLines = wrapArabicTitle(params.subtitle, 28).slice(0, 2);

  const titleStartY = titleLines.length === 1 ? 265 : titleLines.length === 2 ? 245 : 225;
  const titleMarkup = titleLines
    .map(
      (line, idx) =>
        `<text x="210" y="${titleStartY + idx * 54}" text-anchor="middle" font-family="Amiri, Georgia, serif" font-size="40" font-weight="700" fill="${p.ink}">${escXml(line)}</text>`
    )
    .join('');

  const subY = titleStartY + titleLines.length * 54 + 14;
  const subMarkup = subLines
    .map(
      (line, idx) =>
        `<text x="210" y="${subY + idx * 24}" text-anchor="middle" font-family="IBM Plex Sans Arabic, Arial, sans-serif" font-size="14.5" font-weight="400" fill="${p.sub}" opacity="0.92">${escXml(line)}</text>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 594" width="420" height="594">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.bg2}"/>
    </linearGradient>
    <linearGradient id="foil" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#a8833c"/>
      <stop offset="50%" stop-color="#e5c883"/>
      <stop offset="100%" stop-color="#b48e44"/>
    </linearGradient>
  </defs>
  <rect width="420" height="594" fill="url(#bg)"/>
  <!-- Subtle architectural geometric lattice -->
  <g stroke="${p.accent}" stroke-opacity="0.09" fill="none" stroke-width="1">
    <circle cx="210" cy="297" r="176"/>
    <circle cx="210" cy="297" r="138"/>
    <rect x="86" y="173" width="248" height="248" transform="rotate(45 210 297)"/>
    <rect x="108" y="195" width="204" height="204"/>
  </g>
  <!-- Spine gold band accent on right (RTL hardcover) -->
  <rect x="394" y="0" width="26" height="594" fill="${p.band}"/>
  <line x1="392" y1="0" x2="392" y2="594" stroke="url(#foil)" stroke-width="1.5" opacity="0.65"/>
  <!-- Outer double ornamental frame -->
  <rect x="28" y="28" width="346" height="538" fill="none" stroke="url(#foil)" stroke-width="1.5" opacity="0.82"/>
  <rect x="37" y="37" width="328" height="520" fill="none" stroke="${p.accent}" stroke-width="0.7" opacity="0.45"/>
  <!-- Corner diamonds -->
  <polygon points="37,37 46,37 37,46" fill="${p.accent}" opacity="0.85"/>
  <polygon points="365,37 356,37 365,46" fill="${p.accent}" opacity="0.85"/>
  <polygon points="37,557 46,557 37,548" fill="${p.accent}" opacity="0.85"/>
  <polygon points="365,557 356,557 365,548" fill="${p.accent}" opacity="0.85"/>
  <!-- Top imprint & category -->
  <text x="201" y="88" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="10.5" font-weight="600" letter-spacing="3" fill="${p.accent}">BIN ALI BOOKS</text>
  <line x1="154" y1="104" x2="248" y2="104" stroke="${p.accent}" stroke-width="1" opacity="0.65"/>
  <text x="201" y="138" text-anchor="middle" font-family="IBM Plex Sans Arabic, Arial, sans-serif" font-size="13.5" font-weight="600" fill="${p.sub}">${escXml(params.category)}</text>
  <!-- Center title -->
  ${titleMarkup}
  <line x1="138" y1="${subY - 22}" x2="264" y2="${subY - 22}" stroke="url(#foil)" stroke-width="1.6"/>
  ${subMarkup}
  <!-- Emblem above author -->
  <g transform="translate(185,436)" fill="none" stroke="url(#foil)" stroke-width="1.8" stroke-linejoin="round">
    <path d="M16 20c-4-3-9-4-14-2v18c5-2 10-1 14 2 4-3 9-4 14-2V18c-5-2-10-1-14 2Z"/>
    <path d="M16 20v18"/>
  </g>
  <!-- Author & Edition Footer -->
  <text x="201" y="505" text-anchor="middle" font-family="IBM Plex Sans Arabic, Arial, sans-serif" font-size="17" font-weight="700" fill="${p.ink}">${escXml(params.author)}</text>
  <text x="201" y="532" text-anchor="middle" font-family="IBM Plex Sans Arabic, Arial, sans-serif" font-size="11.5" fill="${p.accent}" opacity="0.9">الطبعة التنفيذية · ${params.year}</text>
</svg>`;

  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  coverCache.set(key, uri);
  return uri;
}
