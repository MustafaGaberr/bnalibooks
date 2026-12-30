import type { CSSProperties } from 'react';
import type { Book } from '../types/domain';
import { generateBookCoverSvg } from '../utils/bookCoverArt';

interface CodexBook3DProps {
  book: Book;
  withFlyleaf?: boolean;
  glossRef?: (el: HTMLElement | null) => void;
}

export function CodexBook3D({ book, withFlyleaf = false, glossRef }: CodexBook3DProps) {
  const coverUrl = generateBookCoverSvg({
    title: book.title,
    subtitle: book.subtitle,
    author: book.author,
    category: book.category,
    year: book.year,
    theme: book.coverTheme,
  });

  const firstSample = book.sampleSpreadPages[0];
  const style = { '--binding': book.spineColor } as CSSProperties;

  return (
    <span className="codex" style={style}>
      <span className="codex-back" />
      <span className="codex-edge codex-cap" />
      <span className="codex-edge codex-side" />
      <span className="codex-edge codex-spine" />
      <span className="codex-edge codex-foot" />
      {withFlyleaf && (
        <span className="codex-flyleaf" aria-hidden="true">
          <span className="codex-flyleaf-kicker">{firstSample?.chapterLabel ?? 'مقتطف من الكتاب'}</span>
          <span className="codex-flyleaf-title">{firstSample?.heading ?? book.title}</span>
          <span className="codex-flyleaf-excerpt">{firstSample?.paragraphs[0] ?? book.description}</span>
          <span className="codex-flyleaf-foot">{book.author} · {book.year}</span>
        </span>
      )}
      <span className="codex-face">
        <img src={coverUrl} alt={`غلاف كتاب ${book.title}`} draggable={false} />
        <i className="codex-gloss" ref={glossRef} />
      </span>
    </span>
  );
}
