import type { ArticleTone } from '@/types/domain';

const TONE_MAP: Record<ArticleTone, { bg1: string; bg2: string; line: string; tag: string; ink: string }> = {
  emerald: { bg1: '#173e3a', bg2: '#0d2220', line: '#c5a059', tag: 'rgba(197,160,89,0.2)', ink: '#e7d5ad' },
  navy: { bg1: '#1c2f48', bg2: '#0f1b2b', line: '#d2ae66', tag: 'rgba(210,174,102,0.18)', ink: '#e4d4b0' },
  sand: { bg1: '#ede2ce', bg2: '#dccbb0', line: '#7d5e27', tag: 'rgba(18,41,39,0.08)', ink: '#1d3431' },
  espresso: { bg1: '#4a311e', bg2: '#29190e', line: '#d8b46d', tag: 'rgba(216,180,109,0.18)', ink: '#f2e5cb' },
  slate: { bg1: '#2d3f42', bg2: '#182426', line: '#cfb073', tag: 'rgba(207,176,115,0.18)', ink: '#e5e0d4' },
};

const cache = new Map<string, string>();

function escXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function generateArticlePlaceholderSvg(params: {
  title: string;
  category: string;
  coverTone?: ArticleTone;
}): string {
  const tone = params.coverTone ?? 'emerald';
  const key = `${tone}|${params.category}|${params.title}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const p = TONE_MAP[tone];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="400" fill="url(#g)"/>
  <!-- Quiet editorial architectural grid & arch motif -->
  <g stroke="${p.line}" stroke-opacity="0.16" fill="none" stroke-width="1">
    <line x1="0" y1="80" x2="640" y2="80"/>
    <line x1="0" y1="320" x2="640" y2="320"/>
    <line x1="120" y1="0" x2="120" y2="400"/>
    <line x1="520" y1="0" x2="520" y2="400"/>
    <circle cx="320" cy="200" r="118"/>
    <circle cx="320" cy="200" r="76" stroke-dasharray="4 6"/>
    <rect x="236" y="116" width="168" height="168" transform="rotate(45 320 200)"/>
  </g>
  <rect x="24" y="24" width="592" height="352" fill="none" stroke="${p.line}" stroke-opacity="0.34" stroke-width="1"/>
  <!-- Minimal centered emblem & subtle placeholder label -->
  <g transform="translate(300,162)" fill="none" stroke="${p.line}" stroke-width="1.8" stroke-linejoin="round" opacity="0.88">
    <path d="M20 24c-5-4-11-5-17-2v22c6-3 12-2 17 2 5-4 11-5 17-2V22c-6-3-12-2-17 2Z"/>
    <path d="M20 24v22"/>
  </g>
  <text x="320" y="242" text-anchor="middle" font-family="IBM Plex Sans Arabic, Arial, sans-serif" font-size="14" font-weight="600" fill="${p.ink}" opacity="0.9">${escXml(params.category)}</text>
  <text x="320" y="268" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="10.5" font-weight="600" letter-spacing="2.8" fill="${p.line}" opacity="0.72">BIN ALI BOOKS</text>
</svg>`;

  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  cache.set(key, uri);
  return uri;
}
