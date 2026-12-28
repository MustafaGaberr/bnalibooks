import InteractiveBook from './components/InteractiveBook.jsx';

const FEATURES = [
  {
    title: 'قراءة تفاعلية حيّة',
    description: 'هوامش وملاحظات وعناصر تتفاعل معك داخل الصفحة.',
  },
  {
    title: 'مكتبة عربية منتقاة',
    description: 'إصدارات متنوعة مصمّمة خصيصاً للقراءة الرقمية الممتعة.',
  },
  {
    title: 'تجربة مخصّصة لكل قارئ',
    description: 'تحكّم سلس بالتصفّح والأدوات في كل فصل.',
  },
];

export default function App() {
  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <a className="brand" href="#top" aria-label="د/ بشير بن علي — binalibooks.com">
            <svg
              className="brand-mark"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M16 9c-2.6-1.8-6.4-2.2-9.5-1.1v16.3c3.1-1.1 6.9-.7 9.5 1.1 2.6-1.8 6.4-2.2 9.5-1.1V7.9C22.4 6.8 18.6 7.2 16 9Z"
                stroke="#102033"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M16 9v16.3"
                stroke="#1A5E63"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path d="M22.5 7.2v8l-2-1.5-2 1.5v-7.1" fill="#B5892E" />
            </svg>
          </a>
          <a className="domain-pill" href="https://binalibooks.com" dir="ltr">
            binalibooks.com
          </a>
        </div>
      </header>

      <main id="top" className="main">
        <div className="container">
          <div className="layout">
            <section className="info" aria-labelledby="main-heading">
              <div className="status" role="status">
                <span className="status-dot" aria-hidden="true" />
                <span>الموقع قيد الإنشاء</span>
              </div>

              <h1 id="main-heading" className="headline">
                متجر كتب تفاعلي يفتح صفحاته قريباً
              </h1>

              <p className="lead">
                نعمل حالياً على تجهيز المتجر التفاعلي لمؤلفات د/ بشير بن علي،
                ليمنحك تجربة قراءة عربية حيّة تجمع بين جمال الكتاب الورقي
                وتفاعلية العالم الرقمي.
              </p>

              <ul className="features" aria-label="ملامح التجربة القادمة">
                {FEATURES.map((feature) => (
                  <li className="feature-row" key={feature.title}>
                    <span className="feature-title">{feature.title}</span>
                    <span className="feature-desc">{feature.description}</span>
                  </li>
                ))}
              </ul>
            </section>

            <InteractiveBook />
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>
            © 2026 د/ بشير بن علي — <span className="ltr">binalibooks.com</span>
          </span>
        </div>
      </footer>
    </>
  );
}
