import { useEffect, useRef, useState } from 'react';

const TOTAL_PAGES = 3;
const SITE_URL = 'https://binalibooks.com';
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

const NOTES = {
  margin: {
    label: 'ملاحظة تفاعلية — هامش حيّ',
    text: 'في الكتب التفاعلية لا تُدفن الشروح في آخر الكتاب، بل تظهر بجوار الفقرة فور لمسها لتبقى مسترسلاً في القراءة.',
  },
  journey: {
    label: 'ملاحظة تفاعلية — حوار تفاعلي',
    text: 'تتضمّن الإصدارات التفاعلية محطات تأمّل وبطاقات معرفية وأسئلة قصيرة تساعدك على تذكّر الأفكار والتفاعل معها.',
  },
};

const DEFAULT_NOTE_TEXT =
  'اختر عبارةً ذات خط متقطّع داخل النص لعرض الشرح المرافق لها.';

function toArabicNumber(num) {
  return String(num).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export default function InteractiveBook() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeNoteKey, setActiveNoteKey] = useState(null);
  const [copyLabel, setCopyLabel] = useState('انسخ رابط الموقع');
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const goToPage = (pageNumber) => {
    setCurrentPage(Math.max(1, Math.min(TOTAL_PAGES, pageNumber)));
  };

  const toggleNote = (key) => {
    setActiveNoteKey((prev) => (prev === key ? null : key));
  };

  const handleCopyLink = () => {
    const showCopied = () => {
      setCopyLabel('تم نسخ الرابط');
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopyLabel('انسخ رابط الموقع');
      }, 2000);
    };

    const fallbackCopy = () => {
      const temp = document.createElement('textarea');
      temp.value = SITE_URL;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        showCopied();
      } catch {
        setCopyLabel(SITE_URL);
      }
      document.body.removeChild(temp);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(SITE_URL).then(showCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      if (currentPage < TOTAL_PAGES) {
        event.preventDefault();
        goToPage(currentPage + 1);
      }
    } else if (event.key === 'ArrowRight') {
      if (currentPage > 1) {
        event.preventDefault();
        goToPage(currentPage - 1);
      }
    }
  };

  const activeNote = activeNoteKey ? NOTES[activeNoteKey] : null;

  return (
    <section className="specimen-wrap" aria-label="عيّنة كتاب تفاعلي">
      <div className="book-stage">
        <div className="ribbon" aria-hidden="true" />
        <div
          className="book"
          tabIndex={0}
          role="region"
          aria-roledescription="كتاب تفاعلي"
          aria-label="تصفّح صفحات العيّنة التفاعلية"
          onKeyDown={handleKeyDown}
        >
          <div className="book-viewport" aria-live="polite">
            {currentPage === 1 && (
              <article key={1} className="page is-active" aria-label="الغلاف">
                <svg
                  className="cover-ornament"
                  viewBox="0 0 44 44"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 4h22M4 4v22"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M10 10h12M10 10v12"
                    stroke="#B5892E"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="14"
                    y="14"
                    width="6"
                    height="6"
                    transform="rotate(45 17 17)"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>

                <div className="cover-body">
                  <div className="cover-rule" aria-hidden="true" />
                  <h2 className="cover-title">د/ بشير بن علي</h2>
                  <p className="cover-subtitle">عيّنة من تجربة القراءة التفاعلية</p>
                </div>

                <div className="cover-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => goToPage(2)}
                  >
                    افتح الكتاب
                  </button>
                </div>
              </article>
            )}

            {currentPage === 2 && (
              <article key={2} className="page is-active" aria-label="صفحة تفاعلية">
                <div>
                  <h2 className="page-heading">صفحة تفاعلية</h2>
                  <p className="page-hint">
                    انقر على إحدى الكلمات المميّزة لفتح ملاحظتها:
                  </p>

                  <p className="excerpt">
                    لا ينتهي الكتاب عند آخر سطر فيه، بل حين يجد القارئ فيه{' '}
                    <button
                      type="button"
                      className="term-btn"
                      aria-expanded={activeNoteKey === 'margin'}
                      aria-controls="marginNoteBox"
                      onClick={() => toggleNote('margin')}
                    >
                      هامشاً حيّاً
                    </button>{' '}
                    يجمع بين متعة التأمّل ووضوح المعنى، وتتحوّل فيه القراءة إلى{' '}
                    <button
                      type="button"
                      className="term-btn"
                      aria-expanded={activeNoteKey === 'journey'}
                      aria-controls="marginNoteBox"
                      onClick={() => toggleNote('journey')}
                    >
                      حوار تفاعلي
                    </button>{' '}
                    مع النص في كل فصل.
                  </p>
                </div>

                <div
                  className={`margin-note${activeNote ? '' : ' is-empty'}`}
                  id="marginNoteBox"
                  role="status"
                  aria-live="polite"
                >
                  <span className="margin-note-label">
                    {activeNote ? activeNote.label : 'ملاحظة تفاعلية'}
                  </span>
                  <p className="margin-note-text">
                    {activeNote ? activeNote.text : DEFAULT_NOTE_TEXT}
                  </p>
                </div>
              </article>
            )}

            {currentPage === 3 && (
              <article key={3} className="page is-active" aria-label="الإطلاق قريباً">
                <div className="colophon">
                  <h2 className="colophon-title">نراك قريباً</h2>
                  <span className="colophon-domain" dir="ltr">
                    binalibooks.com
                  </span>
                  <p className="colophon-text">
                    نستعد لفتح أبواب المتجر وتقديم إصداراتنا التفاعلية الأولى.
                    احتفظ بالرابط للعودة إلينا عند الإطلاق.
                  </p>
                  <div className="colophon-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleCopyLink}
                    >
                      {copyLabel}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => goToPage(1)}
                    >
                      العودة للغلاف
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>

          <nav className="book-nav" aria-label="التنقّل بين صفحات الكتاب">
            <button
              type="button"
              className="nav-btn"
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              السابق
            </button>
            <span className="page-indicator" aria-label="رقم الصفحة">
              {toArabicNumber(currentPage)} / {toArabicNumber(TOTAL_PAGES)}
            </span>
            <button
              type="button"
              className="nav-btn"
              disabled={currentPage === TOTAL_PAGES}
              onClick={() => goToPage(currentPage + 1)}
            >
              التالي
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}
