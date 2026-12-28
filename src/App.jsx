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

        <div className="social-links" aria-label="وسائل التواصل">
          <span
            className="social-btn social-btn-static"
            role="img"
            aria-label="واتساب"
            title="واتساب — قريباً"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.86 9.86 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2Zm5.78 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.66-.61-2.91-1.26-4.81-4.2-4.96-4.39-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.97 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.08.12.08.7-.16 1.38Z" />
            </svg>
          </span>

          <span
            className="social-btn social-btn-static"
            role="img"
            aria-label="البريد الإلكتروني"
            title="البريد الإلكتروني — قريباً"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m3.8 6.5 8.2 6.2 8.2-6.2" />
            </svg>
          </span>

          <a
            className="social-btn"
            href="https://www.instagram.com/basheerconsult/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="إنستغرام"
            title="إنستغرام"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </a>

          <a
            className="social-btn"
            href="https://www.linkedin.com/in/%D8%AF-%D8%A8%D8%B4%D9%8A%D8%B1-%D8%A8%D9%86-%D8%B9%D9%84%D9%8A-2a8a47139/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="لينكدإن"
            title="لينكدإن"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5S4.14 7.5 5.25 7.5 7.25 6.61 7.25 5.5 6.36 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.25 8.22C14.37 8.22 13.48 9.25 13 10.01V8.5H9.63C9.68 9.48 9.63 19.5 9.63 19.5H13V13.36C13 13.02 13.03 12.69 13.13 12.45C13.4 11.78 14.01 11.09 15.05 11.09C16.39 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
            </svg>
          </a>
        </div>
      </section>
    </main>
  );
}
