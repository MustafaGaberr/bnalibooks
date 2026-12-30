import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type Transition,
} from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { cn } from '@/lib/utils';

// ---- Shared AudioContext for synthesized bookshelf sounds ----
type AudioContextCtor = typeof AudioContext;

let context: AudioContext | null = null;
let master: GainNode | null = null;
let users = 0;

export interface SoundSettingsEntry {
  depth: number;
  enabled: boolean;
  volume: number;
}

const providers = new Set<SoundSettingsEntry>();
let allowed = true;
let volume = 1;

function applySettings() {
  let chosen: SoundSettingsEntry | undefined;
  for (const entry of providers) {
    if (!chosen || entry.depth >= chosen.depth) chosen = entry;
  }
  allowed = chosen?.enabled ?? true;
  volume = Math.min(1, Math.max(0, chosen?.volume ?? 1));
  if (master) master.gain.value = volume;
}

export function registerSoundSettings(entry: SoundSettingsEntry) {
  providers.add(entry);
  applySettings();
  return {
    update: applySettings,
    release() {
      providers.delete(entry);
      applySettings();
    },
  };
}

export function retainAudioContext() {
  users++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    users--;
    if (users === 0 && context) {
      void context.close();
      context = null;
      master = null;
    }
  };
}

export function getAudioContext(): AudioContext | null {
  if (!allowed || volume <= 0) return null;
  if (!context) {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume().catch(() => undefined);
  return context;
}

export function audioOutput(ctx: AudioContext): AudioNode {
  if (master?.context !== ctx) {
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  return master;
}

const gains = new WeakMap<BaseAudioContext, Map<string, GainNode>>();

export function playerGain(ctx: AudioContext, key: string, level: number): GainNode {
  let byKey = gains.get(ctx);
  if (!byKey) {
    byKey = new Map();
    gains.set(ctx, byKey);
  }
  let gain = byKey.get(key);
  if (!gain) {
    gain = ctx.createGain();
    gain.gain.value = level;
    gain.connect(audioOutput(ctx));
    byKey.set(key, gain);
  }
  return gain;
}

// ---- Synthesized book slide & spine tap sounds ----
const MASTER_GAIN = 0.2;
const MIN_TAP_GAP = 0.045;
const LAND_AT = 0.2;
const SEAT_AT = 0.22;

type Output = { master: GainNode; white: AudioBuffer; friction: AudioBuffer };
const buffers = new WeakMap<AudioContext, Omit<Output, 'master'>>();

function whiteNoise(ctx: AudioContext, seconds: number) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function frictionNoise(ctx: AudioContext, seconds: number) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const grain = Math.max(1, Math.round(ctx.sampleRate * 0.003));
  let target = 0.6;
  let amp = 0.6;
  for (let i = 0; i < length; i++) {
    if (i % grain === 0) {
      target = Math.random() < 0.06 ? 1.5 : 0.3 + Math.random() * 0.7;
    }
    amp += (target - amp) * 0.02;
    data[i] = (Math.random() * 2 - 1) * amp;
  }
  return buffer;
}

function ensureOutput() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  let noise = buffers.get(ctx);
  if (!noise) {
    noise = { white: whiteNoise(ctx, 0.5), friction: frictionNoise(ctx, 0.6) };
    buffers.set(ctx, noise);
  }
  return { ctx, master: playerGain(ctx, 'book', MASTER_GAIN), ...noise };
}

function burst(
  ctx: AudioContext,
  out: Output,
  buffer: AudioBuffer,
  at: number,
  {
    type,
    frequency,
    to,
    q = 0.8,
    attack,
    decay,
    gain,
  }: {
    type: BiquadFilterType;
    frequency: number;
    to?: number;
    q?: number;
    attack: number;
    decay: number;
    gain: number;
  }
) {
  const peakAt = at + attack;
  const end = peakAt + decay * 1.6;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(frequency, at);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, peakAt + decay);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, peakAt);
  env.gain.setTargetAtTime(0, peakAt, decay / 3);
  source.connect(filter).connect(env).connect(out.master);
  const offset = Math.random() * Math.max(0, buffer.duration - (end - at) - 0.01);
  source.start(at, offset);
  source.stop(end + 0.02);
  source.onended = () => env.disconnect();
}

function body(
  ctx: AudioContext,
  out: Output,
  at: number,
  { frequency, decay, gain }: { frequency: number; decay: number; gain: number }
) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, at);
  osc.frequency.exponentialRampToValueAtTime(frequency * 0.88, at + decay);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  osc.connect(env).connect(out.master);
  osc.start(at);
  osc.stop(at + decay + 0.02);
  osc.onended = () => env.disconnect();
}

export interface BookSounds {
  prepare: () => void;
  pull: () => void;
  push: () => void;
  tap: () => void;
  dispose: () => void;
}

export function createBookSounds(): BookSounds {
  const release = retainAudioContext();
  let disposed = false;
  let lastTap = Number.NEGATIVE_INFINITY;
  const live = () => (disposed ? null : ensureOutput());

  return {
    prepare() {
      live();
    },
    pull() {
      const out = live();
      if (!out) return;
      const { ctx } = out;
      const now = ctx.currentTime;
      burst(ctx, out, out.white, now, {
        type: 'highpass',
        frequency: 3200,
        attack: 0.001,
        decay: 0.012,
        gain: 0.3,
      });
      burst(ctx, out, out.friction, now + 0.008, {
        type: 'bandpass',
        frequency: 850,
        to: 2000,
        q: 0.7,
        attack: 0.05,
        decay: 0.17,
        gain: 0.75,
      });
      burst(ctx, out, out.white, now + LAND_AT, {
        type: 'lowpass',
        frequency: 1100,
        q: 0.5,
        attack: 0.002,
        decay: 0.06,
        gain: 0.45,
      });
      body(ctx, out, now + LAND_AT, { frequency: 190, decay: 0.07, gain: 0.22 });
    },
    push() {
      const out = live();
      if (!out) return;
      const { ctx } = out;
      const now = ctx.currentTime;
      burst(ctx, out, out.friction, now, {
        type: 'bandpass',
        frequency: 1800,
        to: 750,
        q: 0.7,
        attack: 0.04,
        decay: 0.17,
        gain: 0.65,
      });
      burst(ctx, out, out.white, now + SEAT_AT, {
        type: 'highpass',
        frequency: 2200,
        attack: 0.001,
        decay: 0.01,
        gain: 0.35,
      });
      burst(ctx, out, out.white, now + SEAT_AT, {
        type: 'lowpass',
        frequency: 600,
        q: 0.6,
        attack: 0.002,
        decay: 0.08,
        gain: 0.75,
      });
      body(ctx, out, now + SEAT_AT, { frequency: 115, decay: 0.09, gain: 0.4 });
    },
    tap() {
      const out = live();
      if (!out) return;
      const { ctx } = out;
      const now = ctx.currentTime;
      if (now - lastTap < MIN_TAP_GAP) return;
      lastTap = now;
      burst(ctx, out, out.friction, now, {
        type: 'bandpass',
        frequency: 2600 + Math.random() * 900,
        to: 1800,
        attack: 0.004,
        decay: 0.04,
        gain: 0.3,
      });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      release();
    },
  };
}

// ---- Motion tokens ----
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;

export function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  return canHover;
}

// ---- i18n helper ----
export type Messages = Record<string, string>;
export type LocaleMessages = Record<string, Partial<Messages>>;

type LocaleContextValue = {
  locale?: string;
  messages: LocaleMessages;
};

const NO_MESSAGES: LocaleMessages = {};
const LocaleContext = createContext<LocaleContextValue>({ messages: NO_MESSAGES });

export function formatNumber(value: number, locale?: string) {
  return locale ? new Intl.NumberFormat(locale).format(value) : String(value);
}

export function LocaleProvider({
  locale,
  messages = NO_MESSAGES,
  children,
}: {
  locale: string;
  messages?: LocaleMessages;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useMessages<T extends Messages>(
  namespace: string,
  defaults: T,
  labels?: Partial<T>
) {
  const { locale, messages } = useContext(LocaleContext);
  const provided = messages[namespace];
  const labelsKey = labels ? JSON.stringify(labels) : '';
  const stableLabels = useMemo(
    () => (labelsKey ? (JSON.parse(labelsKey) as Partial<T>) : undefined),
    [labelsKey]
  );

  return useCallback(
    (key: keyof T & string, values?: Record<string, string | number>) => {
      const template = stableLabels?.[key] ?? provided?.[key] ?? defaults[key];
      if (!values) return template;
      return template.replace(/\{(\w+)\}/g, (match, name: string) => {
        const value = values[name];
        if (value === undefined) return match;
        return typeof value === 'number' ? formatNumber(value, locale) : value;
      });
    },
    [defaults, stableLabels, locale, provided]
  );
}

function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Implicit capture still applies on touch.
  }
}

function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Already dropped.
  }
}

// ---- Bookshelf API ----
export const bookshelfMessages = {
  label: 'Bookshelf',
  book: '{title}',
  bookWithAuthor: '{title} by {author}',
};

export type BookshelfMessages = typeof bookshelfMessages;

export type BookshelfBook = {
  id: string;
  title: string;
  author?: string;
  color: string;
  textColor?: string;
  coverImage?: string;
  thickness?: number;
};

export interface BookshelfProps {
  books: BookshelfBook[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  height?: number;
  coverRatio?: number;
  gap?: number;
  openGap?: number;
  tilt?: boolean;
  sound?: boolean;
  labels?: Partial<BookshelfMessages>;
  className?: string;
}

const PULL = { duration: 0.42, ease: EASE_OUT };
const TURN = { duration: 0.5, ease: EASE_OUT };
const LAG = 0.08;
const INSTANT = { duration: 0 };
const FADE = { duration: 0.2, ease: EASE_OUT };

const DEFAULT_THICKNESS = 44;
const PULL_DEPTH = 40;
const HOVER_LIFT = 8;
const HOVER_DEPTH = 10;
const HOVER_TIP = 5;
const MAX_TILT = 6;
const SIDE_SHADE = 0.5;
const DRAG_SLOP = 6;
const FLING = 0.22;
const RUBBER = 0.3;

function readableText(color: string) {
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return '#ffffff';
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex;
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.55 ? '#1c1917' : '#fafaf9';
}

type Layout = { slots: number[]; width: number };

function layoutShelf(
  books: BookshelfBook[],
  openIndex: number,
  cover: number,
  gap: number,
  openGap: number
): Layout {
  const slots: number[] = [];
  let x = 0;
  books.forEach((book, i) => {
    const open = i === openIndex;
    if (i > 0) x += open || i - 1 === openIndex ? openGap : gap;
    slots.push(x);
    x += open ? cover : (book.thickness ?? DEFAULT_THICKNESS);
  });
  return { slots, width: x };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function Bookshelf({
  books,
  value,
  defaultValue = null,
  onValueChange,
  height = 330,
  coverRatio = 0.68,
  gap = 5,
  openGap = 22,
  tilt = true,
  sound = false,
  labels,
  className,
}: BookshelfProps) {
  const t = useMessages('bookshelf', bookshelfMessages, labels);
  const reduce = useReducedMotion() ?? false;
  const canHover = useHoverCapable();

  const soundsRef = useRef<BookSounds | null>(null);
  const sounds = useCallback(() => {
    if (!sound) return null;
    soundsRef.current ??= createBookSounds();
    return soundsRef.current;
  }, [sound]);
  useEffect(
    () => () => {
      soundsRef.current?.dispose();
      soundsRef.current = null;
    },
    []
  );

  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue);
  const openId = value !== undefined ? value : uncontrolled;
  const openIndex = books.findIndex((b) => b.id === openId);
  const [closingId, setClosingId] = useState<string | null>(null);

  const setOpen = useCallback(
    (id: string | null) => {
      if (id === openId) return;
      setClosingId(openId);
      if (value === undefined) setUncontrolled(id);
      onValueChange?.(id);
      if (id === null) sounds()?.push();
      else sounds()?.pull();
    },
    [openId, value, onValueChange, sounds]
  );

  const cover = Math.round(height * coverRatio);
  const closed = layoutShelf(books, -1, cover, gap, openGap);
  const shelf = layoutShelf(books, openIndex, cover, gap, openGap);

  const frameRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    setFrameWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = frameWidth ? Math.min(1, frameWidth / closed.width) : 1;
  const visible = frameWidth ? frameWidth / fit : shelf.width;
  const canOverflow = frameWidth > 0 && closed.width + cover + 2 * openGap > visible;
  const overflowing = openIndex >= 0 && shelf.width > visible;

  let rowX = -shelf.width / 2;
  if (overflowing) {
    const center = shelf.slots[openIndex] + cover / 2;
    rowX = clamp(-center, visible / 2 - shelf.width, -visible / 2);
  }

  const pan = useMotionValue(0);
  const panMin = overflowing ? visible / 2 - shelf.width - rowX : 0;
  const panMax = overflowing ? -visible / 2 - rowX : 0;
  const panRange = useRef({ min: panMin, max: panMax, fit });
  panRange.current = { min: panMin, max: panMax, fit };

  useEffect(() => {
    void openId;
    if (pan.get() === 0) return;
    const controls = animate(pan, 0, reduce ? INSTANT : TURN);
    return () => controls.stop();
  }, [openId, pan, reduce]);

  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    pan: number;
    dragging: boolean;
    lastX: number;
    lastT: number;
    vx: number;
  } | null>(null);
  const swallowClick = useRef(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swallowClick.current = false;
    sounds()?.prepare();
    if (!overflowing) return;
    pan.stop();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pan: pan.get(),
      dragging: false,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.dragging) {
      if (Math.abs(dx) < DRAG_SLOP || Math.abs(dx) < Math.abs(e.clientY - d.y)) {
        return;
      }
      d.dragging = true;
      capturePointer(e.currentTarget, e.pointerId);
    }
    const { min, max, fit: scale } = panRange.current;
    const raw = d.pan + dx / scale;
    const over = raw > max ? raw - max : raw < min ? raw - min : 0;
    pan.set(raw - over + over * RUBBER);
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) d.vx = ((e.clientX - d.lastX) / dt) * 1000;
    d.lastX = e.clientX;
    d.lastT = now;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.dragging) return;
    releasePointer(e.currentTarget, e.pointerId);
    swallowClick.current = true;
    const { min, max, fit: scale } = panRange.current;
    const target = clamp(pan.get() + (d.vx * FLING) / scale, min, max);
    if (reduce) pan.set(target);
    else animate(pan, target, TURN);
  };

  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!overflowing || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    pan.stop();
    const { min, max, fit: scale } = panRange.current;
    pan.set(clamp(pan.get() - e.deltaX / scale, min, max));
  };

  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const index = buttonsRef.current.indexOf(e.target as HTMLButtonElement);
    if (index < 0) return;
    let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = index + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = books.length - 1;
    else if (e.key === 'Escape' && openId !== null) {
      e.preventDefault();
      setOpen(null);
      return;
    } else return;
    e.preventDefault();
    next = clamp(next, 0, books.length - 1);
    buttonsRef.current[next]?.focus();
    if (openId !== null) setOpen(books[next].id);
  };

  const [hoverId, setHoverId] = useState<string | null>(null);
  const slide = reduce ? INSTANT : { ...TURN, delay: openIndex >= 0 ? LAG : 0 };

  return (
    <div
      ref={frameRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      className={cn('beui-shelf-frame', canOverflow && 'can-overflow', className)}
      style={{ height: (height + 64) * fit }}
    >
      <div
        className="beui-shelf-stage"
        style={{
          height,
          marginTop: -height / 2,
          transform: `scale(${fit})`,
        }}
      >
        <ul
          aria-label={t('label')}
          onKeyDown={onKeyDown}
          className="beui-shelf-list"
          style={{ height }}
        >
          {books.map((book, i) => (
            <ShelfBookItem
              key={book.id}
              book={book}
              name={
                book.author
                  ? t('bookWithAuthor', { title: book.title, author: book.author })
                  : t('book', { title: book.title })
              }
              x={rowX + shelf.slots[i]}
              slide={slide}
              pan={pan}
              open={i === openIndex}
              closing={book.id === closingId}
              hovered={canHover && hoverId === book.id}
              tilt={tilt && canHover}
              reduce={reduce}
              height={height}
              cover={cover}
              buttonRef={(el) => {
                buttonsRef.current[i] = el;
              }}
              onToggle={() => setOpen(i === openIndex ? null : book.id)}
              onHover={(over) => {
                setHoverId((id) => (over ? book.id : id === book.id ? null : id));
                if (over && i !== openIndex) sounds()?.tap();
              }}
              onSettled={() => setClosingId((id) => (id === book.id ? null : id))}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

function ShelfBookItem({
  book,
  name,
  x,
  slide,
  pan,
  open,
  closing,
  hovered,
  tilt,
  reduce,
  height,
  cover,
  buttonRef,
  onToggle,
  onHover,
  onSettled,
}: {
  book: BookshelfBook;
  name: string;
  x: number;
  slide: Transition;
  pan: MotionValue<number>;
  open: boolean;
  closing: boolean;
  hovered: boolean;
  tilt: boolean;
  reduce: boolean;
  height: number;
  cover: number;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onHover: (over: boolean) => void;
  onSettled: () => void;
}) {
  const thickness = book.thickness ?? DEFAULT_THICKNESS;
  const text = book.textColor ?? readableText(book.color);
  const turned = open && !reduce;
  const lifted = hovered && !open && !reduce;
  const turn = (cover - thickness) / 2;

  const angle = useMotionValue(turned ? -90 : 0);
  const coverShade = useTransform(angle, [-90, 0], [0, SIDE_SHADE]);
  const spineShade = useTransform(angle, [-90, 0], [SIDE_SHADE, 0]);

  const frontZ = useTransform(angle, (a) => (a < -45 ? 3 : 1));
  const backZ = useTransform(angle, (a) => (a < -45 ? 2 : 1));
  const zIndex = reduce ? (open ? 3 : 1) : open ? frontZ : closing ? backZ : 1;

  const tiltX = useSpring(0, SPRING_MOUSE);
  const tiltY = useSpring(0, SPRING_MOUSE);
  const canTilt = tilt && turned;
  useEffect(() => {
    if (canTilt) return;
    tiltX.set(0);
    tiltY.set(0);
  }, [canTilt, tiltX, tiltY]);

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!canTilt || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    tiltY.set((px - 0.5) * 2 * MAX_TILT);
    tiltX.set((0.5 - py) * 2 * MAX_TILT);
  };

  return (
    <motion.li
      className="beui-book-li"
      style={{ width: thickness, height, zIndex }}
      initial={false}
      animate={{ x }}
      transition={slide}
    >
      <motion.span className="beui-book-inset" style={{ x: pan }}>
        <span aria-hidden className="beui-book-inset no-pointer">
          <motion.span
            className="beui-book-3d"
            style={{
              width: thickness,
              height,
              transformOrigin: '50% 100% 0',
            }}
            initial={false}
            animate={{
              y: lifted ? -HOVER_LIFT : 0,
              z: turned ? PULL_DEPTH : lifted ? HOVER_DEPTH : 0,
              rotateX: lifted ? -HOVER_TIP : 0,
            }}
            transition={reduce ? INSTANT : { ...PULL, delay: closing && !open ? LAG : 0 }}
            onAnimationComplete={() => {
              if (closing && !open) onSettled();
            }}
          >
            <motion.span
              className="beui-book-shadow"
              style={{ top: height - 12, width: cover, height: 28, z: -2 }}
              initial={false}
              animate={{ opacity: open ? 1 : 0, scaleX: open || reduce ? 1 : 0.6 }}
              transition={reduce ? FADE : PULL}
            />
            <motion.span
              className="beui-book-3d"
              style={{
                width: thickness,
                height,
                rotateX: tiltX,
                rotateY: tiltY,
                transformOrigin: `${cover / 2}px 50% 0`,
              }}
            >
              <motion.span
                className="beui-book-3d"
                style={{
                  width: thickness,
                  height,
                  transformOrigin: `${thickness / 2}px 50% ${-cover / 2}px`,
                }}
                initial={false}
                animate={{
                  x: turned ? turn : 0,
                  z: turned ? turn : 0,
                  rotateY: turned ? -90 : 0,
                }}
                transition={reduce ? INSTANT : { ...TURN, delay: open ? LAG : 0 }}
                onUpdate={(latest) => {
                  const val = Number.parseFloat(String(latest.rotateY));
                  if (!Number.isNaN(val)) angle.set(val);
                }}
              >
                <Spine
                  book={book}
                  text={text}
                  thickness={thickness}
                  height={height}
                  hidden={open && reduce}
                  shade={reduce ? null : spineShade}
                />
                <Cover
                  book={book}
                  text={text}
                  thickness={thickness}
                  width={cover}
                  height={height}
                  reduce={reduce}
                  open={open}
                  shade={reduce ? null : coverShade}
                />
              </motion.span>
            </motion.span>
          </motion.span>
        </span>

        <button
          ref={buttonRef}
          type="button"
          aria-label={name}
          aria-pressed={open}
          onClick={onToggle}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') onHover(true);
          }}
          onPointerLeave={() => {
            onHover(false);
            tiltX.set(0);
            tiltY.set(0);
          }}
          onPointerMove={onPointerMove}
          className="beui-book-hit"
          style={{ width: open ? cover : thickness, height }}
        />
      </motion.span>
    </motion.li>
  );
}

function Shade({ opacity }: { opacity: MotionValue<number> | null }) {
  if (!opacity) return null;
  return <motion.span className="beui-book-shade" style={{ opacity }} />;
}

function Spine({
  book,
  text,
  thickness,
  height,
  hidden,
  shade,
}: {
  book: BookshelfBook;
  text: string;
  thickness: number;
  height: number;
  hidden: boolean;
  shade: MotionValue<number> | null;
}) {
  return (
    <motion.span
      className="beui-book-spine"
      style={{ width: thickness, height, backgroundColor: book.color, color: text }}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={FADE}
    >
      <span className="beui-spine-cloth" />
      <span className="beui-spine-rule-top" />
      <span className="beui-spine-rule-bottom" />
      {book.author ? <span className="beui-spine-author">{book.author}</span> : null}
      <span className="beui-spine-title">{book.title}</span>
      <Shade opacity={shade} />
    </motion.span>
  );
}

function Cover({
  book,
  text,
  thickness,
  width,
  height,
  reduce,
  open,
  shade,
}: {
  book: BookshelfBook;
  text: string;
  thickness: number;
  width: number;
  height: number;
  reduce: boolean;
  open: boolean;
  shade: MotionValue<number> | null;
}) {
  const flat = reduce;
  return (
    <motion.span
      className="beui-book-cover"
      style={{
        width,
        height,
        backgroundColor: book.color,
        color: text,
        transformOrigin: '0 50%',
        transform: flat ? 'none' : `translateX(${thickness}px) rotateY(90deg)`,
      }}
      initial={false}
      animate={{ opacity: flat && !open ? 0 : 1 }}
      transition={FADE}
    >
      {book.coverImage ? (
        <img src={book.coverImage} alt="" draggable={false} className="beui-cover-img" />
      ) : (
        <>
          <span className="beui-cover-fallback-title">{book.title}</span>
          {book.author ? <span className="beui-cover-fallback-author">{book.author}</span> : null}
        </>
      )}
      <span className="beui-cover-hinge" />
      <Shade opacity={shade} />
    </motion.span>
  );
}

export default Bookshelf;
