import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

function InstagramGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5S4.14 7.5 5.25 7.5 7.25 6.61 7.25 5.5 6.36 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.25 8.22C14.37 8.22 13.48 9.25 13 10.01V8.5H9.63C9.68 9.48 9.63 19.5 9.63 19.5H13V13.36C13 13.02 13.03 12.69 13.13 12.45C13.4 11.78 14.01 11.09 15.05 11.09C16.39 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
    </svg>
  );
}

export function ContactPage() {
  const { showToast } = useStore();
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast('تم إرسال رسالتك بنجاح، وسيتم الرد عليك خلال يومي عمل.');
  };

  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap">
          <h1>تواصل معنا</h1>
          <p>للاستفسارات حول الإصدارات، طلبات الكميات للشركات، أو التنسيق المبدئي للاستشارات والتدريب.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="surface-panel" style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
              <MapPin size={22} color="var(--gold-deep)" />
              <div>
                <strong>المقر الرئيسي</strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-soft)' }}>الرياض، المملكة العربية السعودية (الأحد – الخميس، ٩ ص – ٥ م)</p>
              </div>
            </div>
            <div className="surface-panel" style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
              <Mail size={22} color="var(--gold-deep)" />
              <div>
                <strong>البريد الإلكتروني</strong>
                <p dir="ltr" style={{ fontSize: '0.9rem', color: 'var(--ink-soft)', textAlign: 'right' }}>info@binalibooks.com</p>
              </div>
            </div>
            <div className="surface-panel" style={{ display: 'flex', gap: '0.9rem', alignItems: 'center' }}>
              <Phone size={22} color="var(--gold-deep)" />
              <div>
                <strong>واتساب خدمة العملاء</strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-soft)' }}>قريباً</p>
              </div>
            </div>
            <div className="surface-panel" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a
                href="https://www.instagram.com/basheerconsult/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <InstagramGlyph />
                إنستغرام (@basheerconsult)
              </a>
              <a
                href="https://www.linkedin.com/in/%D8%AF-%D8%A8%D8%B4%D9%8A%D8%B1-%D8%A8%D9%86-%D8%B9%D9%84%D9%8A-2a8a47139/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <LinkedinGlyph />
                لينكدإن
              </a>
            </div>
          </div>

          <div className="surface-panel">
            {sent ? (
              <div style={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: '0.9rem', padding: '2rem 1rem' }}>
                <CheckCircle2 size={46} color="var(--emerald-ok)" />
                <h2 style={{ fontSize: '1.6rem' }}>تم استلام رسالتك</h2>
                <p style={{ color: 'var(--ink-soft)' }}>نقدّر تواصلك، وسيقوم الفريق بالرد عليك في أقرب وقت.</p>
                <button type="button" className="btn btn-outline" onClick={() => setSent(false)}>إرسال رسالة أخرى</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.5rem' }}>أرسل رسالة مباشرة</h2>
                <div className="field">
                  <label htmlFor="c-name">الاسم</label>
                  <input id="c-name" required placeholder="الاسم الكريم" />
                </div>
                <div className="field">
                  <label htmlFor="c-email">البريد الإلكتروني</label>
                  <input id="c-email" type="email" required dir="ltr" style={{ textAlign: 'right' }} placeholder="name@email.com" />
                </div>
                <div className="field">
                  <label htmlFor="c-topic">الموضوع</label>
                  <select id="c-topic">
                    <option>استفسار عن الإصدارات والكتب</option>
                    <option>طلب نسخ بكميات للشركات والجهات</option>
                    <option>الاستشارات والتدريب القيادي</option>
                    <option>دعوة متحدث أو ظهور إعلامي</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="c-msg">نص الرسالة</label>
                  <textarea id="c-msg" required placeholder="اكتب تفاصيل استفسارك هنا..." />
                </div>
                <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                  إرسال الرسالة
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
