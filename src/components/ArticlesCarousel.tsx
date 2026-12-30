import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { generateArticlePlaceholderSvg } from '@/utils/articleCoverArt';
import { formatArabicDate } from '@/utils/format';
import type { Article } from '@/types/domain';

interface ArticlesCarouselProps {
  articles: Article[];
}

export function ArticlesCarousel({ articles }: ArticlesCarouselProps) {
  const reduce = useReducedMotion() ?? false;
  const [perView, setPerView] = useState(3);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const updatePerView = () => {
      const w = window.innerWidth;
      if (w >= 1040) setPerView(3);
      else if (w >= 640) setPerView(2);
      else setPerView(1);
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  const maxIndex = Math.max(0, articles.length - perView);
  useEffect(() => {
    setIndex((cur) => Math.min(cur, maxIndex));
  }, [maxIndex]);

  // Exact percentage shift with zero JS pixel-measurement drift.
  // In RTL flex layout, item 0 starts on the right edge; positive X shifts cards from left into view.
  const targetX = `${(index * 100) / perView}%`;

  // Pointer swipe support while keeping card links cleanly clickable
  const dragRef = useRef<{ id: number; startX: number; startY: number; dragged: boolean } | null>(null);
  const swallowClickRef = useRef(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    swallowClickRef.current = false;
    dragRef.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY, dragged: false };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.dragged && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - d.startY)) {
      d.dragged = true;
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    if (!d.dragged) return;
    swallowClickRef.current = true;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 48) {
      // In RTL, dragging rightward reveals next (left-side) cards; leftward returns to previous.
      setIndex((cur) => Math.max(0, Math.min(maxIndex, cur + (dx > 0 ? 1 : -1))));
    }
  };

  return (
    <section className="band paper-grain">
      <div className="wrap">
        <div className="band-head" style={{ marginBottom: '1.8rem' }}>
          <div>
            <h2>المقالات</h2>
          </div>

          <div className="articles-head-controls">
            <button
              type="button"
              className="icon-circle"
              aria-label="المقال السابق"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              className="icon-circle"
              aria-label="المقال التالي"
              disabled={index >= maxIndex}
              onClick={() => setIndex((i) => Math.min(maxIndex, i + 1))}
            >
              <ArrowLeft size={18} />
            </button>
            <Link to="/insights" className="text-link">
              جميع المقالات
            </Link>
          </div>
        </div>

        <div
          className="articles-carousel-viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={(e) => {
            if (swallowClickRef.current) {
              swallowClickRef.current = false;
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <motion.div
            className="articles-carousel-track"
            initial={false}
            animate={{ x: targetX }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: 'spring', stiffness: 260, damping: 32, mass: 0.7 }
            }
          >
            {articles.map((art) => {
              const imgSrc =
                art.coverImage ||
                generateArticlePlaceholderSvg({
                  title: art.title,
                  category: art.category,
                  coverTone: art.coverTone,
                });

              return (
                <div
                  key={art.id}
                  className="article-carousel-slide"
                  style={{ width: `${100 / perView}%` }}
                >
                  <article className="article-carousel-card">
                    <Link to={`/insights/${art.slug}`} className="article-card-link" draggable={false}>
                      <div className="article-card-media img-frame">
                        <img src={imgSrc} alt={art.title} loading="lazy" draggable={false} />
                      </div>
                      <div className="article-card-body">
                        <div className="article-meta">
                          <span className="badge badge-gold">{art.category}</span>
                          <span>{art.readTime}</span>
                        </div>
                        <h3>{art.title}</h3>
                        <p>{art.excerpt}</p>
                        <span className="article-card-date">{formatArabicDate(art.publishedAt)}</span>
                      </div>
                    </Link>
                  </article>
                </div>
              );
            })}
          </motion.div>
        </div>

        {maxIndex > 0 && (
          <div className="articles-dots" aria-label="تنقل المقالات">
            {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                className={dotIdx === index ? 'active' : ''}
                aria-label={`مجموعة المقالات ${dotIdx + 1}`}
                aria-pressed={dotIdx === index}
                onClick={() => setIndex(dotIdx)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
