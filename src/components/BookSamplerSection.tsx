import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Maximize2, X } from 'lucide-react';
import type { Book } from '../types/domain';

interface BookSamplerSectionProps {
  books: Book[];
}

export function BookSamplerSection({ books }: BookSamplerSectionProps) {
  const [bookIdx, setBookIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const book = books[bookIdx] ?? books[0];
  if (!book) return null;
  const pages = book.sampleSpreadPages;
  const current = pages[pageIdx] ?? pages[0];

  const selectBook = (idx: number) => {
    setBookIdx(idx);
    setPageIdx(0);
  };

  const stepPage = (delta: number) => {
    const next = (pageIdx + delta + pages.length) % pages.length;
    if (cardRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cardRef.current.animate(
        [
          { transform: 'rotateY(0deg)', opacity: 1 },
          { transform: `rotateY(${delta > 0 ? -14 : 14}deg)`, opacity: 0.65, offset: 0.45 },
          { transform: 'rotateY(0deg)', opacity: 1 },
        ],
        { duration: 360, easing: 'cubic-bezier(0.2, 0.72, 0.2, 1)' }
      );
    }
    setPageIdx(next);
  };

  return (
    <section id="samples" className="band band-dark paper-grain">
      <div className="wrap">
        <div className="sampler-grid">
          <div>
            <h2 style={{ fontSize: 'clamp(1.9rem, 3vw, 2.7rem)', marginBottom: '1.6rem' }}>
              مقتطفات من الإصدارات
            </h2>

            {/* Desktop Accordion */}
            <div className="sampler-list">
              {books.slice(0, 5).map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  className={`sampler-item ${i === bookIdx ? 'active' : ''}`}
                  aria-expanded={i === bookIdx}
                  onClick={() => selectBook(i)}
                >
                  <span className="sampler-item-head">
                    <span>{b.title}</span>
                    <small>{b.category}</small>
                  </span>
                  <span className="sampler-item-desc">
                    <div>
                      <p>{b.description}</p>
                    </div>
                  </span>
                </button>
              ))}
            </div>

            {/* Mobile Flow Tabs (no absolute overlay — zero overlap regardless of text length) */}
            <div className="sampler-mobile-tabs">
              <div className="sampler-tab-pills">
                {books.slice(0, 5).map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    className={i === bookIdx ? 'active' : ''}
                    onClick={() => selectBook(i)}
                  >
                    {b.title}
                  </button>
                ))}
              </div>
              <div className="sampler-mobile-desc">{book.description}</div>
            </div>

            <div style={{ marginTop: '1.8rem', display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link to={`/books/${book.slug}`} className="btn btn-gold">
                <BookOpen size={17} />
                تفاصيل الكتاب
              </Link>
              <Link to="/books" className="text-link text-link-light">
                جميع الكتب
              </Link>
            </div>
          </div>

          <div className="sampler-visual">
            <div className="reader-stack">
              <div className="reader-page-card" ref={cardRef}>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '1px solid rgba(197,160,89,0.45)',
                      paddingBottom: '0.65rem',
                      marginBottom: '1.1rem',
                      fontSize: '0.78rem',
                      color: '#8a692b',
                      fontWeight: 600,
                    }}
                  >
                    <span>{current?.chapterLabel}</span>
                    <span className="tabular">ص {current?.pageNum}</span>
                  </div>
                  <h3 style={{ fontSize: 'clamp(1.18rem, 1.8vw, 1.45rem)', marginBottom: '0.9rem', lineHeight: 1.4 }}>
                    {current?.heading}
                  </h3>
                  <p style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.02rem', lineHeight: 1.9, color: 'var(--ink-soft)' }}>
                    {current?.paragraphs[0]}
                  </p>
                  {current?.pullQuote && (
                    <blockquote
                      style={{
                        marginTop: '1rem',
                        padding: '0.7rem 0.95rem',
                        borderInlineStart: '3px solid var(--gold)',
                        background: 'rgba(197,160,89,0.1)',
                        fontSize: '0.88rem',
                        lineHeight: 1.65,
                        color: 'var(--ink)',
                        fontWeight: 600,
                      }}
                    >
                      «{current.pullQuote}»
                    </blockquote>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.65rem', borderTop: '1px solid var(--line)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{book.title}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    style={{ minHeight: '34px', fontSize: '0.78rem', padding: '0 0.7rem' }}
                    onClick={() => setLightboxOpen(true)}
                  >
                    <Maximize2 size={14} />
                    تكبير
                  </button>
                </div>
              </div>
            </div>

            <div className="sampler-pager">
              <button type="button" className="icon-circle icon-circle-dark" aria-label="الصفحة السابقة" onClick={() => stepPage(-1)}>
                <ArrowRight size={18} />
              </button>
              <span className="sampler-page-label tabular">
                صفحة {current?.pageNum} ({pageIdx + 1} من {pages.length})
              </span>
              <button type="button" className="icon-circle icon-circle-dark" aria-label="الصفحة التالية" onClick={() => stepPage(1)}>
                <ArrowLeft size={18} />
              </button>
            </div>

            <div className="sampler-thumbs">
              {pages.map((p, i) => (
                <button
                  key={p.pageNum}
                  type="button"
                  className={`tabular ${i === pageIdx ? 'active' : ''}`}
                  onClick={() => setPageIdx(i)}
                >
                  ص {p.pageNum}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && current && (
        <div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="معاينة الصفحة المكبّرة" onClick={() => setLightboxOpen(false)}>
          <div className="lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <strong>{book.title} — {current.chapterLabel}</strong>
            <button type="button" className="icon-circle icon-circle-dark" aria-label="إغلاق" onClick={() => setLightboxOpen(false)}>
              <X size={18} />
            </button>
          </div>
          <div className="lightbox-canvas" onClick={(e) => e.stopPropagation()}>
            <article className="reader-article-sheet" style={{ color: 'var(--ink)', background: '#fcf8ef' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--gold-deep)', fontWeight: 600, marginBottom: '0.5rem' }}>
                {current.chapterLabel} · صفحة {current.pageNum}
              </div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '1.2rem' }}>{current.heading}</h1>
              {current.paragraphs.map((para, idx) => (
                <p key={idx} style={{ fontSize: '1.2rem' }}>{para}</p>
              ))}
              {current.pullQuote && (
                <blockquote
                  style={{
                    marginTop: '1.4rem',
                    padding: '1rem 1.25rem',
                    borderInlineStart: '4px solid var(--gold)',
                    background: 'rgba(197,160,89,0.12)',
                    fontFamily: 'var(--font-editorial)',
                    fontSize: '1.2rem',
                  }}
                >
                  «{current.pullQuote}»
                </blockquote>
              )}
            </article>
          </div>
          <div className="sampler-pager" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="icon-circle icon-circle-dark" onClick={() => stepPage(-1)}>
              <ArrowRight size={18} />
            </button>
            <span className="tabular">{pageIdx + 1} / {pages.length}</span>
            <button type="button" className="icon-circle icon-circle-dark" onClick={() => stepPage(1)}>
              <ArrowLeft size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
