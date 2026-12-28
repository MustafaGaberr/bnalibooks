function CornerFlourish({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 140"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 108C48 108 86 64 96 0"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M0 128C64 128 112 76 122 0"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.85"
      />
      <path
        d="M0 44C36 44 64 26 74 0"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.65"
      />
    </svg>
  );
}

function Sparkle({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0C12.8 7.5 16.5 11.2 24 12C16.5 12.8 12.8 16.5 12 24C11.2 16.5 7.5 12.8 0 12C7.5 11.2 11.2 7.5 12 0Z" />
    </svg>
  );
}

function BrandLogo() {
  return (
    <div className="logo" aria-label="BIN ALI BOOKS">
      <svg
        className="logo-mark"
        viewBox="0 0 160 112"
        fill="none"
        aria-hidden="true"
      >
        {/* Stylized antique-gold open book */}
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
        {/* Espresso feather quill */}
        <path
          d="M99 58C101 44 109 29 121 18L119 29L129 20C136 14 146 8 156 5C153 13 148 22 140 31L131 32L137 35C129 45 117 53 103 57L94 69L90 66L99 58Z"
          fill="#3B2616"
        />
        <path
          d="M95 65C110 47 128 29 149 12"
          stroke="#FAF6EE"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      <span className="logo-wordmark" dir="ltr">
        BIN ALI BOOKS
      </span>
    </div>
  );
}

export default function App() {
  return (
    <main className="hero">
      <div className="hero-bg" aria-hidden="true" />
      <div className="hero-mist" aria-hidden="true" />

      <div className="gold-frame" aria-hidden="true">
        <CornerFlourish className="corner corner-tl" />
        <CornerFlourish className="corner corner-tr" />
        <CornerFlourish className="corner corner-bl" />
        <CornerFlourish className="corner corner-br" />
      </div>

      <Sparkle className="sparkle sparkle-1" />
      <Sparkle className="sparkle sparkle-2" />
      <Sparkle className="sparkle sparkle-3" />
      <Sparkle className="sparkle sparkle-4" />

      <section className="content" aria-labelledby="main-heading">
        <BrandLogo />

        <h1 id="main-heading" className="headline">
          شغف القراءة يستحق الانتظار...
          <br />
          ترقبونا قريباً!
        </h1>

        <p className="subtitle">
          نعمل بشغف على تجهيز متجرنا الإلكتروني التفاعلي
          <br />
          لنلتقي بكم قريباً في عالمٍ يجمع بين صفحاته أفضل الكتب المميزة.
        </p>

        <div className="status-pill" role="status">
          الموقع تحت الإنشاء والتجهيز حالياً
        </div>
      </section>
    </main>
  );
}
