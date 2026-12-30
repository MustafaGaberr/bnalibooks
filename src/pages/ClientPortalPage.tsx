import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, FileText, Lock, Moon, Printer, Search, Sun } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatArabicDate } from '../utils/format';

function highlightText(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="portal-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function ClientPortalPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { state } = useStore();
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState('');
  const [activeSectionId, setActiveSectionId] = useState('');
  const [passInput, setPassInput] = useState('');
  const [unlockedSlugs, setUnlockedSlugs] = useState<string[]>([]);
  const [error, setError] = useState('');

  // Ensure hidden portal pages strictly block search engine indexing
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const report = slug ? state.reports.find((r) => r.slug === slug) : undefined;

  const visibleSections = useMemo(() => {
    if (!report) return [];
    const q = search.trim().toLowerCase();
    if (!q) return report.sections;
    return report.sections.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.paragraphs.some((p) => p.toLowerCase().includes(q)) ||
        (s.bullets ?? []).some((b) => b.toLowerCase().includes(q))
    );
  }, [report, search]);

  // Directory launcher when no slug provided
  if (!slug) {
    return (
      <main className="band paper-grain">
        <div className="wrap-narrow">
          <div style={{ textAlign: 'center', marginBottom: '2.2rem' }}>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3vw, 2.7rem)' }}>تقارير العملاء</h1>
          </div>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {state.reports.map((rep) => (
              <div key={rep.id} className="surface-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <span className="badge badge-gold">{rep.clientName}</span>
                  <h2 style={{ fontSize: '1.4rem', marginTop: '0.45rem' }}>{rep.title}</h2>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
                    الرابط: <code dir="ltr">/portal/{rep.slug}</code> · رمز الدخول التجريبي:{' '}
                    <strong dir="ltr">{rep.passcode}</strong>
                  </div>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => navigate(`/portal/${rep.slug}`)}>
                  <Lock size={15} />
                  فتح بوابة التقرير
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <div className="portal-gate">
        <div className="surface-panel" style={{ textAlign: 'center', maxWidth: '460px', display: 'grid', gap: '1rem' }}>
          <FileText size={38} color="var(--gold-deep)" style={{ marginInline: 'auto' }} />
          <h1>التقرير غير موجود أو انتهت صلاحيته</h1>
          <Link to="/portal" className="btn btn-primary">العودة لدليل التقارير التجريبي</Link>
        </div>
      </div>
    );
  }

  const isUnlocked = unlockedSlugs.includes(report.slug) || state.session.role === 'admin';

  if (!isUnlocked) {
    const handleUnlock = (e: FormEvent) => {
      e.preventDefault();
      if (passInput.trim() === report.passcode) {
        setUnlockedSlugs((prev) => [...prev, report.slug]);
        setError('');
      } else {
        setError('رمز الوصول غير صحيح. يرجى التحقق والمحاولة مرة أخرى.');
      }
    };

    return (
      <div className="portal-gate paper-grain">
        <div className="surface-panel" style={{ width: 'min(100%, 440px)', padding: '2.3rem', display: 'grid', gap: '1.1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 54, height: 54, borderRadius: '50%', background: 'var(--gold-wash)', color: 'var(--gold-deep)', display: 'grid', placeItems: 'center', marginInline: 'auto', marginBottom: '0.8rem' }}>
              <Lock size={24} />
            </div>
            <h1 style={{ fontSize: '1.55rem', marginTop: '0.4rem' }}>{report.title}</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginTop: '0.3rem' }}>
              خاص بـ {report.clientName}
            </p>
          </div>
          <form onSubmit={handleUnlock} style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="field">
              <label htmlFor="portal-pass">أدخل رمز الوصول الخاص بالعميل</label>
              <input
                id="portal-pass"
                type="password"
                required
                dir="ltr"
                style={{ textAlign: 'center', letterSpacing: '0.16em' }}
                placeholder="••••••••"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
              />
              {error && <span className="field-error">{error}</span>}
              <span className="field-hint">
                رمز الوصول: <strong dir="ltr">{report.passcode}</strong>
              </span>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              فتح التقرير
            </button>
            <Link to="/" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              العودة للموقع الرئيسي
            </Link>
          </form>
        </div>
      </div>
    );
  }

  const currentSecId = activeSectionId || report.sections[0]?.id || '';

  return (
    <div className={`portal-shell ${dark ? 'dark' : ''}`}>
      <header className="portal-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/portal" className="btn btn-sm btn-outline" style={{ borderColor: 'var(--p-border)', color: 'var(--p-fg)', minHeight: '36px' }}>
            <ArrowRight size={15} />
            الخروج
          </Link>
          <div>
            <strong style={{ display: 'block', fontSize: '0.95rem' }}>{report.clientName}</strong>
            <span style={{ fontSize: '0.76rem', color: 'var(--p-muted)' }}>
              بوابة تقارير العملاء · محدّث في {formatArabicDate(report.updatedAt)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          {report.mode === 'structured' && (
            <div className="portal-search">
              <Search size={15} color="var(--p-muted)" />
              <input
                type="search"
                placeholder="بحث سريع داخل التقرير..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline"
            style={{ borderColor: 'var(--p-border)', color: 'var(--p-fg)', minHeight: '36px' }}
            onClick={() => setDark((d) => !d)}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
            {dark ? 'وضع نهاري' : 'وضع ليلي'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-gold"
            style={{ minHeight: '36px' }}
            onClick={() => window.print()}
          >
            <Printer size={15} />
            طباعة / تصدير PDF
          </button>
        </div>
      </header>

      <div className="portal-layout">
        <aside className="portal-sidebar" aria-label="أقسام التقرير">
          <div className="portal-sidebar-title">شجرة أقسام الدراسة</div>
          {report.mode === 'structured' ? (
            report.sections.map((sec, i) => (
              <button
                key={sec.id}
                type="button"
                className={`portal-nav-item ${currentSecId === sec.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveSectionId(sec.id);
                  document.getElementById(`sec-${sec.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {i + 1}. {sec.title}
              </button>
            ))
          ) : (
            <div style={{ padding: '0.6rem', fontSize: '0.86rem', color: 'var(--p-muted)' }}>
              تقرير مخصّص
            </div>
          )}
        </aside>

        <main className="portal-content">
          {report.mode === 'html' && report.customHtml ? (
            <iframe
              title={report.title}
              className="portal-iframe"
              sandbox="allow-same-origin"
              srcDoc={report.customHtml}
            />
          ) : (
            <article className="portal-doc">
              <span className="badge badge-gold" style={{ marginBottom: '0.75rem' }}>دراسة استشارية سرية</span>
              <h1>{report.title}</h1>
              <p style={{ color: 'var(--p-muted)', fontSize: '0.95rem' }}>
                إعداد: د. بشير بن علي — BIN ALI BOOKS | موجّه إلى: {report.clientName}
              </p>

              {visibleSections.length === 0 ? (
                <p style={{ marginTop: '2rem', color: 'var(--p-muted)' }}>لا توجد فقرات مطابقة لعبارة البحث «{search}».</p>
              ) : (
                visibleSections.map((sec) => (
                  <section key={sec.id} id={`sec-${sec.id}`}>
                    <h2>{highlightText(sec.title, search)}</h2>
                    <p style={{ color: 'var(--p-muted)', marginBottom: '0.9rem', fontWeight: 500 }}>
                      {highlightText(sec.summary, search)}
                    </p>
                    {sec.metrics && sec.metrics.length > 0 && (
                      <div className="portal-kpi-grid">
                        {sec.metrics.map((m) => (
                          <div key={m.label} className="portal-kpi">
                            <b className="tabular">{m.value}</b>
                            <span>{m.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx} style={{ lineHeight: 1.9, marginBottom: '0.85rem' }}>
                        {highlightText(p, search)}
                      </p>
                    ))}
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul style={{ display: 'grid', gap: '0.5rem', paddingInlineStart: '1.25rem', lineHeight: 1.75 }}>
                        {sec.bullets.map((b, idx) => (
                          <li key={idx}>{highlightText(b, search)}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))
              )}
            </article>
          )}
        </main>
      </div>
    </div>
  );
}
