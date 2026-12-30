import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { createPageSounds, type PageSounds } from '@/lib/page-sounds';
import type { SampleSpreadPage } from '../types/domain';

interface ChapterSpreadReaderProps {
  bookTitle: string;
  pages: SampleSpreadPage[];
}

interface ActiveTurn {
  dir: 1 | -1;
  fromIndex: number;
  toIndex: number;
}

const DRAG_SLOP = 6;
const COMMIT_THRESHOLD = 0.32;
const FLING_VELOCITY = 340;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));

function SpreadPageFace({
  page,
  bookTitle,
}: {
  page: SampleSpreadPage | null;
  bookTitle: string;
}) {
  if (!page) {
    return (
      <div className="spread-paper" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <BookOpen size={30} color="var(--gold)" />
        <p style={{ marginTop: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-editorial)', fontSize: '1.25rem' }}>
          نهاية معاينة الفصل الأول
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginTop: '0.35rem' }}>
          نهاية المعاينة المجانية.
        </p>
      </div>
    );
  }

  return (
    <div className="spread-paper">
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.72rem',
            color: 'var(--gold-deep)',
            fontWeight: 600,
            paddingBottom: '0.45rem',
            marginBottom: '0.75rem',
            borderBottom: '1px solid rgba(197,160,89,0.4)',
          }}
        >
          <span>{page.chapterLabel}</span>
          <span>{bookTitle}</span>
        </div>
        <h3 style={{ fontSize: 'clamp(1rem, 1.45vw, 1.28rem)', marginBottom: '0.65rem', lineHeight: 1.38 }}>
          {page.heading}
        </h3>
        {page.paragraphs.map((p, idx) => (
          <p
            key={idx}
            style={{
              fontFamily: 'var(--font-editorial)',
              fontSize: 'clamp(0.84rem, 1.05vw, 0.98rem)',
              lineHeight: 1.78,
              color: 'var(--ink-soft)',
              marginBottom: '0.65rem',
            }}
          >
            {p}
          </p>
        ))}
        {page.pullQuote && (
          <blockquote
            style={{
              marginTop: '0.55rem',
              padding: '0.5rem 0.75rem',
              borderInlineStart: '2.5px solid var(--gold)',
              background: 'rgba(197,160,89,0.1)',
              fontSize: '0.8rem',
              lineHeight: 1.55,
              color: 'var(--ink)',
            }}
          >
            «{page.pullQuote}»
          </blockquote>
        )}
      </div>
      <div
        className="tabular"
        style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'var(--ink-muted)',
          paddingTop: '0.45rem',
          borderTop: '1px solid var(--line)',
        }}
      >
        — {page.pageNum} —
      </div>
    </div>
  );
}

export function ChapterSpreadReader({ bookTitle, pages }: ChapterSpreadReaderProps) {
  const reduce = useReducedMotion() ?? false;
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 720px)').matches : false
  );
  const [index, setIndex] = useState(0);
  const [sound, setSound] = useState(true);
  const [activeTurn, setActiveTurn] = useState<ActiveTurn | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const soundsRef = useRef<PageSounds | null>(null);
  const activeTurnRef = useRef<ActiveTurn | null>(null);
  activeTurnRef.current = activeTurn;

  const progress = useMotionValue(0);
  const leafDir = activeTurn?.dir ?? 1;
  const leafRotateY = useTransform(progress, [0, 1], leafDir > 0 ? [0, 180] : [0, -180]);
  const frontShade = useTransform(progress, [0, 0.5, 1], [0, 0.24, 0.36]);
  const backShade = useTransform(progress, [0, 0.5, 1], [0.36, 0.22, 0]);
  const underShadow = useTransform(progress, [0, 0.5, 1], [0, 0.38, 0]);
  const curlSheen = useTransform(progress, [0, 0.3, 0.5, 0.72, 1], [0, 0.26, 0.42, 0.2, 0]);

  const getSounds = useCallback(() => {
    if (!sound) return null;
    soundsRef.current ??= createPageSounds();
    return soundsRef.current;
  }, [sound]);

  useEffect(() => {
    return () => {
      soundsRef.current?.dispose();
      soundsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const sync = () => {
      setIsMobile(mq.matches);
      setIndex((cur) => {
        if (!mq.matches && cur % 2 !== 0) return Math.max(0, cur - 1);
        return cur;
      });
    };
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const step = isMobile ? 1 : 2;
  const canPrev = index > 0;
  const canNext = index + step < pages.length;

  const dragRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastX: number;
    lastT: number;
    vx: number;
    width: number;
    side: 'left' | 'right';
    dragging: boolean;
    dir: 1 | -1 | null;
    rustled: boolean;
  } | null>(null);

  const settleAnimRef = useRef<ReturnType<typeof animate> | null>(null);

  const runProgrammaticTurn = useCallback(
    (dir: 1 | -1) => {
      if (activeTurnRef.current) return;
      const target = index + dir * step;
      if (target < 0 || target >= pages.length) return;

      if (reduce) {
        setIndex(target);
        getSounds()?.settle();
        return;
      }

      const turn: ActiveTurn = { dir, fromIndex: index, toIndex: target };
      progress.set(0);
      setActiveTurn(turn);
      setHoverSide(null);
      getSounds()?.fullTurn();

      settleAnimRef.current?.stop();
      settleAnimRef.current = animate(progress, 1, {
        duration: 0.56,
        ease: [0.24, 0.9, 0.34, 1],
        onComplete: () => {
          setIndex(target);
          setActiveTurn(null);
          progress.set(0);
        },
      });
    },
    [index, step, pages.length, reduce, progress, getSounds]
  );

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || activeTurnRef.current || !stageRef.current) return;
    getSounds()?.prepare();
    const rect = stageRef.current.getBoundingClientRect();
    const side = e.clientX - rect.left < rect.width / 2 ? 'left' : 'right';
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      width: rect.width,
      side,
      dragging: false,
      dir: null,
      rustled: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;

    // Subtle hover corner peel on mouse when idle
    if (!d) {
      if (e.pointerType !== 'mouse' || activeTurnRef.current || !stageRef.current || isMobile) {
        if (hoverSide !== null) setHoverSide(null);
        return;
      }
      const rect = stageRef.current.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.28 && canNext) setHoverSide('left');
      else if (relX > 0.72 && canPrev) setHoverSide('right');
      else if (hoverSide !== null) setHoverSide(null);
      return;
    }

    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (!d.dragging) {
      if (Math.abs(dx) < DRAG_SLOP || Math.abs(dx) < Math.abs(dy)) return;
      const desiredDir: 1 | -1 = dx > 0 ? 1 : -1;
      const allowed = desiredDir === 1 ? canNext : canPrev;
      if (!allowed) return;
      d.dir = desiredDir;
      d.dragging = true;
      setIsDragging(true);
      setHoverSide(null);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Touch implicit capture fallback
      }
      const turn: ActiveTurn = {
        dir: desiredDir,
        fromIndex: index,
        toIndex: index + desiredDir * step,
      };
      progress.set(0);
      setActiveTurn(turn);
      getSounds()?.lift();
    }

    if (!d.dir) return;
    const travel = isMobile ? d.width * 0.82 : d.width * 0.76;
    const p = clamp((d.dir * dx) / travel, 0, 1);
    progress.set(p);

    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) d.vx = ((e.clientX - d.lastX) / dt) * 1000;
    d.lastX = e.clientX;
    d.lastT = now;

    if (!d.rustled && p >= 0.24) {
      d.rustled = true;
      getSounds()?.rustle(1);
    }
  };

  const finishPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);

    if (!d.dragging || !d.dir) {
      if (e.type === 'pointerup') {
        if (d.side === 'left' && canNext) runProgrammaticTurn(1);
        else if (d.side === 'right' && canPrev) runProgrammaticTurn(-1);
      }
      return;
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Already released
    }

    const p = progress.get();
    const dir = d.dir;
    const targetIndex = index + dir * step;
    const shouldCommit = p > COMMIT_THRESHOLD || (dir * d.vx > FLING_VELOCITY && p > 0.08);

    settleAnimRef.current?.stop();
    if (shouldCommit) {
      const duration = Math.max(0.18, (1 - p) * 0.46);
      window.setTimeout(() => getSounds()?.settle(), Math.max(40, duration * 620));
      settleAnimRef.current = animate(progress, 1, {
        duration,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          setIndex(targetIndex);
          setActiveTurn(null);
          progress.set(0);
        },
      });
    } else {
      const duration = Math.max(0.16, p * 0.34);
      window.setTimeout(() => getSounds()?.settle(), Math.max(30, duration * 700));
      settleAnimRef.current = animate(progress, 0, {
        duration,
        ease: [0.2, 0.72, 0.2, 1],
        onComplete: () => {
          setActiveTurn(null);
          progress.set(0);
        },
      });
    }
  };

  useEffect(() => {
    return () => {
      settleAnimRef.current?.stop();
    };
  }, []);

  if (pages.length === 0) return null;

  // Determine static base faces and turning leaf faces cleanly for zero flicker
  let staticRight: SampleSpreadPage | null = pages[index] ?? null;
  let staticLeft: SampleSpreadPage | null = pages[index + 1] ?? null;
  let leafFront: SampleSpreadPage | null = null;
  let leafBack: SampleSpreadPage | null = null;

  if (activeTurn) {
    if (isMobile) {
      staticRight = pages[activeTurn.toIndex] ?? null;
      leafFront = pages[activeTurn.fromIndex] ?? null;
      leafBack = pages[activeTurn.toIndex] ?? null;
    } else if (activeTurn.dir === 1) {
      // Forward RTL turn: left page lifts and folds right
      staticRight = pages[activeTurn.fromIndex] ?? null;
      staticLeft = pages[activeTurn.toIndex + 1] ?? null;
      leafFront = pages[activeTurn.fromIndex + 1] ?? null;
      leafBack = pages[activeTurn.toIndex] ?? null;
    } else {
      // Backward RTL turn: right page lifts and folds left
      staticRight = pages[activeTurn.toIndex] ?? null;
      staticLeft = pages[activeTurn.fromIndex + 1] ?? null;
      leafFront = pages[activeTurn.fromIndex] ?? null;
      leafBack = pages[activeTurn.toIndex + 1] ?? null;
    }
  }

  return (
    <div>
      <div
        ref={stageRef}
        className={`spread-stage ${isDragging ? 'is-dragging' : ''}`}
        aria-label="معاينة مفتوحة من الكتاب"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        onPointerLeave={() => setHoverSide(null)}
      >
        <div className="spread-spine-gutter" aria-hidden="true" />

        <div className={`spread-half spread-right ${hoverSide === 'right' ? 'peel-hover' : ''}`}>
          <SpreadPageFace page={staticRight} bookTitle={bookTitle} />
          {activeTurn && activeTurn.dir === -1 && (
            <motion.span className="spread-cast-shadow on-right" style={{ opacity: underShadow }} />
          )}
        </div>

        <div className={`spread-half spread-left ${hoverSide === 'left' ? 'peel-hover' : ''}`}>
          <SpreadPageFace page={staticLeft} bookTitle={bookTitle} />
          {activeTurn && activeTurn.dir === 1 && (
            <motion.span className="spread-cast-shadow on-left" style={{ opacity: underShadow }} />
          )}
        </div>

        {activeTurn && (
          <motion.div
            className={`spread-flip-leaf ${activeTurn.dir === 1 ? 'from-left' : 'from-right'}`}
            style={{ rotateY: leafRotateY }}
          >
            <div className="spread-flip-face">
              <SpreadPageFace page={leafFront} bookTitle={bookTitle} />
              <motion.span className="spread-leaf-sheen" style={{ opacity: curlSheen }} />
              <motion.span className="spread-leaf-shade" style={{ opacity: frontShade }} />
            </div>
            <div className="spread-flip-face spread-flip-back">
              <SpreadPageFace page={leafBack} bookTitle={bookTitle} />
              <motion.span className="spread-leaf-sheen" style={{ opacity: curlSheen }} />
              <motion.span className="spread-leaf-shade" style={{ opacity: backShade }} />
            </div>
          </motion.div>
        )}
      </div>

      <div className="spread-controls">
        <button
          type="button"
          className="icon-circle"
          aria-label="الصفحتان السابقتان"
          disabled={!canPrev || activeTurn !== null}
          onClick={() => runProgrammaticTurn(-1)}
        >
          <ArrowRight size={18} />
        </button>

        <span className="tabular" style={{ fontSize: '0.92rem', fontWeight: 600, minWidth: '110px', textAlign: 'center' }}>
          {isMobile
            ? `صفحة ${pages[index]?.pageNum ?? 1} (${index + 1}/${pages.length})`
            : pages[index + 1]
              ? `ص ${pages[index]?.pageNum} – ${pages[index + 1].pageNum}`
              : `صفحة ${pages[index]?.pageNum}`}
        </span>

        <button
          type="button"
          className="icon-circle"
          aria-label="الصفحتان التاليتان"
          disabled={!canNext || activeTurn !== null}
          onClick={() => runProgrammaticTurn(1)}
        >
          <ArrowLeft size={18} />
        </button>

        <button
          type="button"
          className="shelf-sound-btn"
          aria-label={sound ? 'كتم صوت الورق' : 'تشغيل صوت الورق'}
          aria-pressed={sound}
          title={sound ? 'كتم الصوت' : 'تشغيل الصوت'}
          onClick={() => setSound((s) => !s)}
        >
          {sound ? <Volume2 size={16} strokeWidth={1.8} /> : <VolumeX size={16} strokeWidth={1.8} />}
        </button>
      </div>
    </div>
  );
}
