import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { CONSULTING_SERVICES } from '../data/seedData';
import { useStore } from '../context/StoreContext';

export function ConsultingPage() {
  const { submitConsultingLead } = useStore();
  const [selectedService, setSelectedService] = useState(CONSULTING_SERVICES[1].id);
  const [companyName, setCompanyName] = useState('');
  const [sector, setSector] = useState('الشركات العائلية والتجارية');
  const [teamSize, setTeamSize] = useState('50 - 200 موظف');
  const [budget, setBudget] = useState('٥٠,٠٠٠ - ١٥٠,٠٠٠ ر.س');
  const [preferredQuarter, setPreferredQuarter] = useState('الربع الأول ٢٠٢٧');
  const [challenge, setChallenge] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitConsultingLead({
      companyName,
      sector,
      teamSize,
      challenge,
      serviceId: selectedService,
      budget,
      preferredQuarter,
      contactName,
      contactEmail,
      contactPhone,
    });
    setSubmitted(true);
    window.scrollTo({ top: document.getElementById('intake-form')?.offsetTop ?? 0, behavior: 'smooth' });
  };

  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap">
          <h1>الاستشارات المؤسسية</h1>
          <p>برامج استشارية وتدريبية للشركات والقيادات في المملكة العربية السعودية والخليج.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="packages-grid">
            {CONSULTING_SERVICES.map((svc) => (
              <article key={svc.id} className={`package-card ${svc.featured ? 'featured' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-gold">{svc.subtitle}</span>
                  {svc.featured && <span className="badge badge-ink">الأكثر طلباً</span>}
                </div>
                <h2 style={{ fontSize: '1.65rem' }}>{svc.title}</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>{svc.duration}</p>
                <div style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.65rem', fontWeight: 700, color: 'var(--ink)', paddingBlock: '0.6rem', borderBlock: '1px solid var(--line)' }}>
                  {svc.priceLabel}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
                  <strong>مناسبة لـ:</strong> {svc.idealFor}
                </p>
                <ul>
                  {svc.features.map((f) => (
                    <li key={f}>
                      <Check size={16} color="var(--gold-deep)" style={{ marginTop: '4px', flex: 'none' }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="#intake-form"
                  className={`btn ${svc.featured ? 'btn-primary' : 'btn-outline'}`}
                  style={{ marginTop: 'auto', width: '100%' }}
                  onClick={() => setSelectedService(svc.id)}
                >
                  تقديم طلب تأهيل لهذه الباقة
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="intake-form" className="band band-alt paper-grain">
        <div className="wrap-narrow">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.5rem)' }}>طلب استشارة</h2>
            <p style={{ color: 'var(--ink-soft)', marginTop: '0.45rem' }}>
              أرسل تفاصيل مختصرة عن مؤسستك لترتيب موعد مناسب.
            </p>
          </div>

          {submitted ? (
            <div className="surface-panel" style={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: '1rem', padding: '3rem 2rem' }}>
              <CheckCircle2 size={50} color="var(--emerald-ok)" strokeWidth={1.6} />
              <h3 style={{ fontSize: '1.75rem' }}>تم استلام طلبكم بنجاح</h3>
              <p style={{ color: 'var(--ink-soft)', maxWidth: '50ch' }}>
                سيتواصل معكم الفريق خلال يومي عمل عبر <strong>{contactEmail}</strong>.
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSubmitted(false);
                  setChallenge('');
                  setCompanyName('');
                }}
              >
                تقديم طلب جديد
              </button>
            </div>
          ) : (
            <form className="surface-panel" style={{ display: 'grid', gap: '1.25rem' }} onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="in-company">اسم الشركة أو الجهة</label>
                  <input id="in-company" required placeholder="مثال: شركة الرياض القابضة" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="in-sector">القطاع</label>
                  <select id="in-sector" value={sector} onChange={(e) => setSector(e.target.value)}>
                    <option>الشركات العائلية والتجارية</option>
                    <option>التطوير العقاري والمقاولات</option>
                    <option>التقنية والحلول الرقمية</option>
                    <option>اللوجستيات وسلاسل الإمداد</option>
                    <option>القطاع المالي والاستثماري</option>
                    <option>القطاع الحكومي أو غير الربحي</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="in-service">الباقة المطلوبة</label>
                  <select id="in-service" value={selectedService} onChange={(e) => setSelectedService(e.target.value)}>
                    {CONSULTING_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="in-size">حجم الفريق</label>
                  <select id="in-size" value={teamSize} onChange={(e) => setTeamSize(e.target.value)}>
                    <option>أقل من 20 موظفاً</option>
                    <option>20 - 50 موظفاً</option>
                    <option>50 - 200 موظف</option>
                    <option>200 - 1,000 موظف</option>
                    <option>أكثر من 1,000 موظف</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="in-budget">الميزانية التقديرية للاستشارة</label>
                  <select id="in-budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
                    <option>جلسة استراتيجية (٢,٥٠٠ ر.س)</option>
                    <option>١٨,٠٠٠ - ٥٠,٠٠٠ ر.س</option>
                    <option>٥٠,٠٠٠ - ١٥٠,٠٠٠ ر.س</option>
                    <option>أكثر من ١٥٠,٠٠٠ ر.س</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="in-quarter">الفترة المستهدفة للبدء</label>
                  <select id="in-quarter" value={preferredQuarter} onChange={(e) => setPreferredQuarter(e.target.value)}>
                    <option>خلال الشهر الحالي</option>
                    <option>الربع الأول ٢٠٢٧</option>
                    <option>الربع الثاني ٢٠٢٧</option>
                    <option>الربع الثالث ٢٠٢٧</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="in-challenge">وصف مختصر للتحدي أو الهدف الاستراتيجي</label>
                <textarea
                  id="in-challenge"
                  required
                  placeholder="اشرح أبرز أولوية ترغبون في معالجتها خلال الأشهر القادمة..."
                  value={challenge}
                  onChange={(e) => setChallenge(e.target.value)}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="in-name">الاسم والمنصب</label>
                  <input id="in-name" required placeholder="مثال: أ. طارق العلي — الرئيس التنفيذي" value={contactName} onChange={(e) => setContactName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="in-phone">رقم الجوال</label>
                  <input id="in-phone" type="tel" required dir="ltr" style={{ textAlign: 'right' }} placeholder="05XXXXXXXX" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                </div>
              </div>

              <div className="field">
                <label htmlFor="in-email">البريد الإلكتروني الرسمي</label>
                <input id="in-email" type="email" required dir="ltr" style={{ textAlign: 'right' }} placeholder="name@company.sa" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                إرسال طلب التأهيل الاستشاري
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
