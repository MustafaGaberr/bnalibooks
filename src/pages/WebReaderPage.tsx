import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FileImage,
  List,
  Lock,
  Minus,
  Plus,
  Type,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CanvasPage } from '../types/domain';

type ReaderTheme = 'paper' | 'sepia' | 'dark';
type ReaderMode = 'text' | 'canvas';

function drawProtectedCanvasPage(
  canvas: HTMLCanvasElement,
  page: CanvasPage,
  bookTitle: string,
  watermarkText: string,
  theme: ReaderTheme
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = 680;
  const h = 920;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.maxWidth = '100%';
  canvas.style.height = 'auto';
  ctx.scale(dpr, dpr);

  const colors =
    theme === 'dark'
      ? { bg: '#162624', fg: '#efe9dc', muted: '#9fb3ad', accent: '#d2ae66', rule: 'rgba(239,233,220,0.16)', wm: 'rgba(239,233,220,0.065)' }
      : theme === 'sepia'
        ? { bg: '#f6eddb', fg: '#312315', muted: '#6b563e', accent: '#9d7732', rule: 'rgba(49,35,21,0.16)', wm: 'rgba(49,35,21,0.06)' }
        : { bg: '#fffdf8', fg: '#122927', muted: '#5a6f6c', accent: '#a58038', rule: 'rgba(18,41,39,0.14)', wm: 'rgba(18,41,39,0.06)' };

  // Page background & border
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = colors.rule;
  ctx.lineWidth = 0.8;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Header
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = colors.accent;
  ctx.font = '600 15px "IBM Plex Sans Arabic", Arial, sans-serif';
  ctx.fillText(page.section, w - 64, 78);

  ctx.textAlign = 'left';
  ctx.fillStyle = colors.muted;
  ctx.fillText(bookTitle, 64, 78);

  ctx.strokeStyle = colors.rule;
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(w - 64, 96);
  ctx.stroke();

  // Heading
  ctx.textAlign = 'right';
  ctx.fillStyle = colors.fg;
  ctx.font = '700 32px Amiri, Georgia, serif';
  ctx.fillText(page.title, w - 64, 162);

  // Body wrapped lines
  ctx.font = '400 22px Amiri, Georgia, serif';
  let y = 230;
  const maxWidth = w - 128;
  const wrapAndDraw = (text: string) => {
    const words = text.split(/\s+/);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, w - 64, y);
        line = word;
        y += 40;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, w - 64, y);
      y += 40;
    }
  };

  for (const para of page.body) {
    wrapAndDraw(para);
    y += 18;
  }

  // Executive diagram box inside canvas
  if (page.diagramCaption) {
    const boxY = Math.max(y + 20, 560);
    ctx.fillStyle = theme === 'dark' ? 'rgba(197,160,89,0.08)' : 'rgba(197,160,89,0.1)';
    ctx.fillRect(64, boxY, w - 128, 175);
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 1;
    ctx.strokeRect(64, boxY, w - 128, 175);

    const steps = ['التشخيص', 'التصميم', 'التنفيذ', 'المتابعة'];
    steps.forEach((lbl, idx) => {
      const bx = w - 104 - idx * 130 - 94;
      ctx.fillStyle = colors.bg;
      ctx.fillRect(bx, boxY + 46, 102, 56);
      ctx.strokeStyle = colors.accent;
      ctx.strokeRect(bx, boxY + 46, 102, 56);
      ctx.fillStyle = colors.fg;
      ctx.textAlign = 'center';
      ctx.font = '600 15px "IBM Plex Sans Arabic", Arial, sans-serif';
      ctx.fillText(lbl, bx + 51, boxY + 80);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = colors.muted;
    ctx.font = '600 14px "IBM Plex Sans Arabic", Arial, sans-serif';
    ctx.fillText(page.diagramCaption, w / 2, boxY + 145);
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = colors.muted;
  ctx.font = '600 14px "IBM Plex Sans Arabic", Arial, sans-serif';
  ctx.fillText(`صفحة ${page.pageNum}`, w / 2, h - 54);

  // Baked translucent watermark inside canvas pixels
  ctx.save();
  ctx.fillStyle = colors.wm;
  ctx.font = '700 15px "IBM Plex Sans Arabic", Arial, sans-serif';
  ctx.textAlign = 'center';
  for (let row = 160; row < h - 80; row += 220) {
    for (let col = 160; col < w - 80; col += 280) {
      ctx.save();
      ctx.translate(col, row);
      ctx.rotate(-0.42);
      ctx.fillText(watermarkText, 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function WebReaderPage() {
  const { slug } = useParams();
  const {
    state,
    hasBookAccess,
    getOrderNumberForBook,
    saveReadingProgress,
    addToCart,
    showToast,
  } = useStore();

  const book = state.books.find((b) => b.slug === slug) ?? state.books[0];
  const saved = book ? state.readingProgress[book.id] : undefined;

  const [mode, setMode] = useState<ReaderMode>('text');
  const [theme, setTheme] = useState<ReaderTheme>('paper');
  const [fontSize, setFontSize] = useState(20);
  const [chapterIdx, setChapterIdx] = useState(saved?.chapterIndex ?? 0);
  const [canvasIdx, setCanvasIdx] = useState(saved?.canvasPageIndex ?? 0);
  const [tocOpen, setTocOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth > 900);
  const [canvasZoom, setCanvasZoom] = useState(1);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const hasFullAccess = book ? hasBookAccess(book.id) : false;
  const orderRef = book ? getOrderNumberForBook(book.id) : 'PREVIEW';
  const buyerName = state.session.role === 'guest' ? 'نسخة معاينة عامة' : state.session.name;
  const buyerEmail = state.session.role === 'guest' ? 'preview@binalibooks.com' : state.session.email;
  const watermarkText = `${buyerName} • ${buyerEmail} • ${orderRef}`;

  // DRM: block right click, copy, cut, selection, print shortcut, and print stylesheet
  useEffect(() => {
    document.body.classList.add('reader-print-blocked');
    const blockEvent = (e: Event) => {
      e.preventDefault();
      showToast('تم تعطيل النسخ والحفظ لحماية حقوق الملكية الفكرية.');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'p', 's', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        showToast('الطباعة والحفظ والنسخ محظور داخل القارئ المحمي.');
      }
    };
    document.addEventListener('copy', blockEvent);
    document.addEventListener('cut', blockEvent);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('reader-print-blocked');
      document.removeEventListener('copy', blockEvent);
      document.removeEventListener('cut', blockEvent);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showToast]);

  // Auto-sync reading progress
  useEffect(() => {
    if (!book) return;
    const total = Math.max(1, book.chapters.length);
    const pct = ((chapterIdx + 1) / total) * 100;
    saveReadingProgress(book.id, chapterIdx, canvasIdx, pct);
  }, [book, chapterIdx, canvasIdx, saveReadingProgress]);

  // Draw Canvas replica page when in canvas mode
  useEffect(() => {
    if (mode !== 'canvas' || !book || !canvasRef.current) return;
    const page = book.canvasPages[canvasIdx] ?? book.canvasPages[0];
    if (!page) return;
    drawProtectedCanvasPage(canvasRef.current, page, book.title, watermarkText, theme);
  }, [mode, book, canvasIdx, theme, watermarkText]);

  if (!book) return null;

  const currentChapter = book.chapters[chapterIdx] ?? book.chapters[0];
  const isLockedChapter = !hasFullAccess && chapterIdx > 0;
  const totalCanvas = book.canvasPages.length;
  const progressPct = Math.round(((chapterIdx + 1) / Math.max(1, book.chapters.length)) * 100);

  return (
    <div
      className={`reader-shell theme-${theme}`}
      onContextMenu={(e) => {
        e.preventDefault();
        showToast('النقر بزر الفأرة الأيمن معطّل داخل القارئ المحمي.');
      }}
    >
      {/* Dynamic Watermark Overlay */}
      <div className="watermark-overlay" aria-hidden="true">
        {Array.from({ length: 15 }).map((_, i) => (
          <span key={i} className="watermark-tile">
            {watermarkText}
          </span>
        ))}
      </div>

      {/* Top Toolbar */}
      <header className="reader-topbar">
        <div className="reader-toolbar-group">
          <Link to={hasFullAccess ? '/my-library' : `/books/${book.slug}`} className="reader-tool-btn">
            <ArrowRight size={15} />
            خروج
          </Link>
          <button type="button" className="reader-tool-btn" onClick={() => setTocOpen((o) => !o)}>
            {tocOpen ? <X size={15} /> : <List size={15} />}
            الفهرس
          </button>
          <strong style={{ fontSize: '0.94rem', fontFamily: 'var(--font-editorial)', paddingInlineStart: '0.25rem' }}>
            {book.title}
          </strong>
        </div>

        <div className="reader-toolbar-group">
          <button
            type="button"
            className={`reader-tool-btn ${mode === 'text' ? 'active' : ''}`}
            onClick={() => setMode('text')}
          >
            <BookOpen size={14} />
            نص
          </button>
          <button
            type="button"
            className={`reader-tool-btn ${mode === 'canvas' ? 'active' : ''}`}
            onClick={() => setMode('canvas')}
          >
            <FileImage size={14} />
            صفحات
          </button>

          {mode === 'text' ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', border: '1px solid var(--reader-border)', borderRadius: '6px', paddingInline: '4px' }}>
              <button type="button" aria-label="تصغير الخط" style={{ width: 28, height: 32, display: 'grid', placeItems: 'center' }} onClick={() => setFontSize((f) => Math.max(15, f - 1))}>
                <Minus size={13} />
              </button>
              <Type size={13} />
              <span className="tabular" style={{ fontSize: '0.78rem', minWidth: 22, textAlign: 'center' }}>{fontSize}</span>
              <button type="button" aria-label="تكبير الخط" style={{ width: 28, height: 32, display: 'grid', placeItems: 'center' }} onClick={() => setFontSize((f) => Math.min(26, f + 1))}>
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <button type="button" className="reader-tool-btn" onClick={() => setCanvasZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}>-</button>
              <span className="tabular" style={{ fontSize: '0.8rem' }}>{Math.round(canvasZoom * 100)}%</span>
              <button type="button" className="reader-tool-btn" onClick={() => setCanvasZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}>+</button>
            </div>
          )}

          <button type="button" className={`reader-tool-btn ${theme === 'paper' ? 'active' : ''}`} onClick={() => setTheme('paper')}>ورقي</button>
          <button type="button" className={`reader-tool-btn ${theme === 'sepia' ? 'active' : ''}`} onClick={() => setTheme('sepia')}>دافئ</button>
          <button type="button" className={`reader-tool-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>ليلي</button>
        </div>
      </header>

      {/* Main Reader Area */}
      <div className="reader-main">
        {tocOpen && (
          <aside className="reader-toc-panel" aria-label="فهرس الكتاب">
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--gold-deep)', marginBottom: '0.4rem' }}>
              الفهرس
            </div>
            {mode === 'text'
              ? book.chapters.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`reader-toc-btn ${idx === chapterIdx ? 'active' : ''}`}
                    onClick={() => {
                      setChapterIdx(idx);
                      if (window.innerWidth <= 900) setTocOpen(false);
                    }}
                  >
                    <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                      <span>{ch.title}</span>
                      {!hasFullAccess && idx > 0 && <Lock size={13} color="var(--gold-deep)" />}
                    </span>
                  </button>
                ))
              : book.canvasPages.map((pg, idx) => (
                  <button
                    key={pg.pageNum}
                    type="button"
                    className={`reader-toc-btn ${idx === canvasIdx ? 'active' : ''}`}
                    onClick={() => {
                      setCanvasIdx(idx);
                      if (window.innerWidth <= 900) setTocOpen(false);
                    }}
                  >
                    صفحة {pg.pageNum} — {pg.title}
                  </button>
                ))}
          </aside>
        )}

        <div className="reader-stage">
          {!hasFullAccess && (
            <div
              style={{
                position: 'relative',
                zIndex: 20,
                width: 'min(100%, 760px)',
                marginBottom: '1rem',
                padding: '0.75rem 1.1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(197,160,89,0.16)',
                border: '1px solid var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
                fontSize: '0.86rem',
              }}
            >
              <span>معاينة الفصل الأول</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => addToCart(book.id, 'digital', 1)}
              >
                شراء النسخة الرقمية
              </button>
            </div>
          )}

          {mode === 'text' ? (
            isLockedChapter ? (
              <div className="reader-article-sheet" style={{ textAlign: 'center', padding: '3.5rem 2rem', display: 'grid', justifyItems: 'center', gap: '1rem' }}>
                <Lock size={44} color="var(--gold-deep)" />
                <h2>اشترِ الكتاب لإكمال القراءة</h2>
                <p style={{ maxWidth: '46ch', color: 'var(--reader-muted)', fontFamily: 'var(--font-sans)' }}>
                  سجّل الدخول بحسابك أو اقتنِ النسخة الرقمية لفتح كافة الفصول.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button type="button" className="btn btn-primary" onClick={() => addToCart(book.id, 'digital', 1)}>
                    شراء النسخة الرقمية
                  </button>
                  <Link to="/login" className="btn btn-outline" style={{ color: 'var(--reader-fg)', borderColor: 'var(--reader-border)' }}>
                    تسجيل الدخول
                  </Link>
                </div>
              </div>
            ) : (
              <article className="reader-article-sheet">
                <div style={{ fontSize: '0.82rem', color: 'var(--gold-deep)', fontWeight: 600, marginBottom: '0.5rem' }}>
                  {book.title} · {book.author}
                </div>
                <h1>{currentChapter?.title}</h1>
                {currentChapter?.content.map((p, idx) => (
                  <p key={idx} style={{ fontSize: `${fontSize}px` }}>
                    {p}
                  </p>
                ))}
                {currentChapter?.keyTakeaways && currentChapter.keyTakeaways.length > 0 && (
                  <div className="reader-takeaways">
                    <strong style={{ display: 'block', marginBottom: '0.55rem' }}>الخلاصات التنفيذية للفصل:</strong>
                    <ul style={{ margin: 0, paddingInlineStart: '1.25rem', display: 'grid', gap: '0.4rem', fontSize: '0.95rem' }}>
                      {currentChapter.keyTakeaways.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )
          ) : (
            <div className="reader-canvas-wrap" style={{ transform: `scale(${canvasZoom})`, transformOrigin: 'top center' }}>
              <canvas ref={canvasRef} aria-label="صفحة من الكتاب" />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <footer className="reader-footer">
        <button
          type="button"
          className="reader-tool-btn"
          disabled={mode === 'text' ? chapterIdx === 0 : canvasIdx === 0}
          onClick={() => (mode === 'text' ? setChapterIdx((i) => Math.max(0, i - 1)) : setCanvasIdx((i) => Math.max(0, i - 1)))}
        >
          <ArrowRight size={15} />
          السابق
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, justifyContent: 'center' }}>
          <span className="tabular" style={{ fontSize: '0.82rem', color: 'var(--reader-muted)' }}>
            {mode === 'text'
              ? `فصل ${chapterIdx + 1} من ${book.chapters.length} (${progressPct}%)`
              : `صفحة ${canvasIdx + 1} من ${totalCanvas}`}
          </span>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <button
          type="button"
          className="reader-tool-btn"
          disabled={mode === 'text' ? chapterIdx >= book.chapters.length - 1 : canvasIdx >= totalCanvas - 1}
          onClick={() =>
            mode === 'text'
              ? setChapterIdx((i) => Math.min(book.chapters.length - 1, i + 1))
              : setCanvasIdx((i) => Math.min(totalCanvas - 1, i + 1))
          }
        >
          التالي
          <ArrowLeft size={15} />
        </button>
      </footer>
    </div>
  );
}
