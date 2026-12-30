import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import type { Book } from '../types/domain';
import { CodexBook3D } from './CodexBook3D';

interface HeroCarousel3DProps {
  books: Book[];
}

const wrap = (i: number, n: number) => ((i % n) + n) % n;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));
const smoothOut = (t: number) => 1 - Math.pow(1 - t, 4);

export function HeroCarousel3D({ books }: HeroCarousel3DProps) {
  const navigate = useNavigate();
  const count = books.length;
  const [front, setFront] = useState(0);

  const worldRef = useRef<HTMLDivElement>(null);
  const volumesWrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const glossRefs = useRef<(HTMLElement | null)[]>([]);

  const animRef = useRef({
    front: 0,
    phase: 0,
    goal: 0,
    origin: 0,
    transition: 0,
    start: performance.now(),
    then: 0,
    raf: 0,
    active: true,
    dx: 0,
    dy: 0,
    mx: 0,
    my: 0,
    scrolled: 0,
    amount: 0,
    travel: 0,
    drag: 0,
    pointer: null as null | { x: number; y: number; w: number; id: number },
    blockClick: false,
  });

  const scheduleRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (count === 0) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const draw = (t: number) => {
      const s = animRef.current;
      s.raf = 0;
      const dt = clamp(t - (s.then || t), 1, 70);
      const still = reduced.matches;
      const rate = still ? 1 : 1 - Math.exp(-dt / 95);
      s.then = t;

      s.dx += (s.mx - s.dx) * rate;
      s.dy += (s.my - s.dy) * rate;
      s.amount += (s.scrolled - s.amount) * rate;
      s.travel += (s.drag - s.travel) * (s.pointer ? 0.65 : rate);

      const t1 = still ? 1 : clamp((t - s.start) / 900, 0, 1);
      const fade = smoothOut(t1);
      const u = still || !s.transition ? 1 : clamp((t - s.transition) / 680, 0, 1);
      const mix = u * u * (3 - 2 * u);
      s.phase = s.origin + (s.goal - s.origin) * mix;
      const orbit = s.phase - (still ? 0 : s.travel);

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const half = count / 2;
        const offset = (((i - orbit + half) % count) + count) % count - half;
        const abs = Math.abs(offset);
        const visible = abs < 1.62;
        el.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) continue;

        el.style.opacity = String(clamp((1.62 - abs) / 0.52, 0, 1));
        const angle = clamp(offset, -1.5, 1.5) * ((2 * Math.PI) / 3);
        const depth = (1 - Math.cos(angle)) / 1.5;
        const cross = Math.max(0, depth - 1) * 2.5;
        const lane = Math.sin(angle) / Math.sin((2 * Math.PI) / 3);
        const dist = Math.min(1, depth);
        const level = (1 - dist) * fade;
        const fan = (0.35 + 0.65 * fade) * (1 + s.amount * 0.14);

        const x = lane * 66 * fan + s.dx * (2.5 + level * 2);
        const y =
          dist * 4 +
          s.dy * (2.2 + level) -
          2.5 * s.amount +
          (1 - fade) * 16 -
          (1 - cross) * Math.sin(u * Math.PI) * 2.5 * Math.min(1, Math.abs(s.goal - s.origin));
        const scale = (1 - 0.17 * dist - 0.06 * cross) * (0.88 + 0.12 * fade);
        const rz = (lane * 12 - 3.5 * level + s.dx * 2) * fan;
        const ry = lane * -14 - 8 * level + s.dx * 8 - 18 * (1 - fade);

        el.style.zIndex = String(Math.round(100 + level * 200 - cross * 90));
        el.style.transform = `translate3d(${x}%,${y}%,0) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${s.dy * -6 - 6 + s.amount * 5}deg) scale(${scale})`;

        const gloss = glossRefs.current[i];
        if (gloss) {
          gloss.style.transform = `translateX(${s.dx * 65 + lane * 42 + s.amount * 40 - 20}%)`;
        }
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `rotate(${s.amount * 32 + s.dx * 7 + orbit * 28}deg)`;
      }

      if (
        t1 < 1 ||
        u < 1 ||
        Math.max(
          Math.abs(s.dx - s.mx),
          Math.abs(s.dy - s.my),
          Math.abs(s.amount - s.scrolled),
          Math.abs(s.travel - s.drag)
        ) > 0.0015
      ) {
        scheduleRef.current();
      }
    };

    scheduleRef.current = () => {
      const s = animRef.current;
      if (!s.raf && s.active && !document.hidden) {
        s.raf = requestAnimationFrame(draw);
      }
    };

    scheduleRef.current();

    const observer = new IntersectionObserver(([entry]) => {
      animRef.current.active = entry.isIntersecting;
      if (entry.isIntersecting) scheduleRef.current();
      else {
        animRef.current.then = 0;
        animRef.current.mx = 0;
        animRef.current.my = 0;
      }
    });
    if (worldRef.current) observer.observe(worldRef.current);

    const onScroll = () => {
      animRef.current.scrolled = reduced.matches ? 0 : clamp(window.scrollY / window.innerHeight, 0, 1);
      scheduleRef.current();
    };
    const onPointerMove = (e: PointerEvent) => {
      const s = animRef.current;
      if (!s.active || reduced.matches || s.pointer || e.pointerType !== 'mouse') return;
      s.mx = (2 * e.clientX) / window.innerWidth - 1;
      s.my = (2 * e.clientY) / window.innerHeight - 1;
      scheduleRef.current();
    };
    const onVis = () => scheduleRef.current();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVis);
      if (animRef.current.raf) cancelAnimationFrame(animRef.current.raf);
    };
  }, [count]);

  const selectIndex = (nextIdx: number) => {
    if (count === 0) return;
    const s = animRef.current;
    const target = wrap(nextIdx, count);
    s.front = target;
    s.origin = s.phase - s.travel;
    s.travel = 0;
    s.drag = 0;
    s.goal = target + count * Math.round((s.origin - target) / count);
    s.transition = performance.now();
    setFront(target);
    scheduleRef.current();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current;
    if (s.pointer || !e.isPrimary || e.button !== 0 || !volumesWrapRef.current) return;
    s.blockClick = false;
    s.pointer = { x: e.clientX, y: e.clientY, w: volumesWrapRef.current.clientWidth, id: e.pointerId };
    s.mx = 0;
    s.my = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current;
    if (s.pointer?.id !== e.pointerId || !volumesWrapRef.current) return;
    const d = e.clientX - s.pointer.x;
    if (!s.blockClick && Math.abs(d) > 8 && Math.abs(d) > Math.abs(e.clientY - s.pointer.y)) {
      volumesWrapRef.current.setPointerCapture(e.pointerId);
      s.blockClick = true;
      volumesWrapRef.current.classList.add('dragging');
    }
    if (s.blockClick) {
      s.drag = clamp(d / (0.31 * s.pointer.w), -0.95, 0.95);
      scheduleRef.current();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = animRef.current;
    if (s.pointer?.id !== e.pointerId) return;
    volumesWrapRef.current?.classList.remove('dragging');
    const shouldMove = s.blockClick && e.type === 'pointerup' && Math.abs(s.drag) > 0.22;
    const dir = Math.sign(s.drag);
    s.pointer = null;
    s.drag = 0;
    if (shouldMove) selectIndex(s.front - dir);
    else scheduleRef.current();
  };

  const activeBook = books[front] ?? books[0];
  if (!activeBook) return null;

  return (
    <div
      className="hero-stage"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          selectIndex(front + 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          selectIndex(front - 1);
        }
      }}
      aria-label="معرض ثلاثي الأبعاد لإصدارات الدكتور بشير بن علي"
    >
      <div id="world" ref={worldRef}>
        <div className="astrolabe" aria-hidden="true">
          <div className="astrolabe-halo" />
          <svg ref={ringRef} className="astrolabe-ring" viewBox="0 0 360 360" fill="none">
            <circle cx="180" cy="180" r="172" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
            <circle cx="180" cy="180" r="148" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i * 15 * Math.PI) / 180;
              const r1 = i % 3 === 0 ? 156 : 163;
              const r2 = 171;
              return (
                <line
                  key={i}
                  x1={180 + Math.cos(a) * r1}
                  y1={180 + Math.sin(a) * r1}
                  x2={180 + Math.cos(a) * r2}
                  y2={180 + Math.sin(a) * r2}
                  stroke="currentColor"
                  strokeWidth={i % 3 === 0 ? 1.5 : 0.8}
                />
              );
            })}
          </svg>
        </div>

        <div
          id="volumes"
          ref={volumesWrapRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {books.map((book, idx) => (
            <button
              key={book.id}
              type="button"
              className="volume-btn"
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              aria-label={idx === front ? `فتح صفحة كتاب ${book.title}` : `عرض كتاب ${book.title}`}
              onClick={() => {
                if (animRef.current.blockClick) {
                  animRef.current.blockClick = false;
                  return;
                }
                if (idx === front) navigate(`/books/${book.slug}`);
                else selectIndex(idx);
              }}
            >
              <CodexBook3D
                book={book}
                glossRef={(el) => {
                  glossRefs.current[idx] = el;
                }}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="stage-controls">
        <button
          type="button"
          className="icon-circle"
          aria-label="الإصدار السابق"
          onClick={() => selectIndex(front - 1)}
        >
          <ArrowRight size={18} strokeWidth={1.8} />
        </button>

        <div className="stage-label-box">
          <span className="stage-book-title" aria-live="polite">
            {activeBook.title}
          </span>
          <div className="stage-dots">
            {books.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={i === front ? 'active' : ''}
                aria-label={`الانتقال إلى ${b.title}`}
                onClick={() => selectIndex(i)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className="icon-circle"
          aria-label="الإصدار التالي"
          onClick={() => selectIndex(front + 1)}
        >
          <ArrowLeft size={18} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => navigate(`/books/${activeBook.slug}`)}
        >
          <BookOpen size={16} strokeWidth={1.8} />
          معاينة الكتاب
        </button>
      </div>
    </div>
  );
}
