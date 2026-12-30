interface BrandLogoProps {
  light?: boolean;
  compact?: boolean;
}

export function BrandLogo({ light = false, compact = false }: BrandLogoProps) {
  const quillColor = light ? '#FAF6EE' : '#3B2616';
  const veinColor = light ? '#0B1C1B' : '#FAF6EE';

  return (
    <span className={`brand-link ${light ? 'brand-light' : ''}`}>
      <svg className="brand-mark-svg" viewBox="0 0 160 112" fill="none" aria-hidden="true">
        <path
          d="M78 101C64 89 44 82 22 86C14.5 87.3 8 81.6 8 74V26C8 17.5 15.2 11 23.7 12C45 14.5 64 21.5 78 34V101Z"
          stroke="#C5A059"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path
          d="M82 101C96 89 116 82 138 86C145.5 87.3 152 81.6 152 74V46"
          stroke="#C5A059"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M82 101V34C92.5 24.5 106 18 121 14.5"
          stroke="#C5A059"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M99 58C101 44 109 29 121 18L119 29L129 20C136 14 146 8 156 5C153 13 148 22 140 31L131 32L137 35C129 45 117 53 103 57L94 69L90 66L99 58Z"
          fill={quillColor}
        />
        <path
          d="M95 65C110 47 128 29 149 12"
          stroke={veinColor}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      {!compact && (
        <span className="brand-text">
          <span className="brand-name-ar">د. بشير بن علي</span>
          <span className="brand-name-en" dir="ltr">
            BIN ALI BOOKS
          </span>
        </span>
      )}
    </span>
  );
}
