import { Link } from 'react-router-dom';
import { Award, BookOpen, ShieldCheck } from 'lucide-react';

const FRAMEWORK = [
  {
    step: '٠١',
    title: 'التشخيص المؤسسي',
    desc: 'مراجعة الأداء المالي والتشغيلي وهيكل اتخاذ القرار عبر مقابلات قيادية وبيانات فعلية.',
  },
  {
    step: '٠٢',
    title: 'التخطيط الاستراتيجي',
    desc: 'صياغة الأولويات السنوية ومصفوفة الصلاحيات ومؤشرات الأداء بلغة واضحة.',
  },
  {
    step: '٠٣',
    title: 'الإشراف والمتابعة',
    desc: 'تفعيل مراجعات الأداء الدورية وتقارير متابعة خاصة لضمان الانضباط التنفيذي.',
  },
  {
    step: '٠٤',
    title: 'الاستدامة ونقل المعرفة',
    desc: 'تأهيل الصف الثاني وتوثيق الأدلة التشغيلية لاستمرارية الأداء داخل المؤسسة.',
  },
];

export function AboutPage() {
  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap">
          <h1>د. بشير بن علي</h1>
          <p>
            مستشار تطوير أعمال وتخطيط استراتيجي، ومؤلف إصدارات متخصصة في الحوكمة والإشراف المؤسسي
            والقيادة في المملكة العربية السعودية والخليج.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '2.5rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1.15rem' }}>
            <h2 style={{ fontSize: '2rem' }}>خبرة تجمع بين عمق التأليف وميدان الإدارة</h2>
            <p style={{ color: 'var(--ink-soft)', lineHeight: 1.9 }}>
              على مدى أكثر من ثمانية عشر عاماً من العمل الاستشاري والأكاديمي والتنفيذي، أشرف د. بشير
              بن علي على مشاريع تحوّل وتطوير أعمال وإعادة هيكلة لعدد واسع من الشركات العائلية القابضة
              والكيانات الخدمية والصناعية داخل المملكة وخارجها.
            </p>
            <p style={{ color: 'var(--ink-soft)', lineHeight: 1.9 }}>
              تقوم فلسفة العمل على مبدأ بسيط وواضح: الخبرة التي لا تتحول إلى أداة يومية مفهومة في يد
              الفريق التنفيذي تبقى حبراً على ورق. ومن هنا جاءت منصة <strong>BIN ALI BOOKS</strong> لتجمع
              بين الكتب التنفيذية المركّزة والخدمات الاستشارية المباشرة.
            </p>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              <Link to="/consulting" className="btn btn-primary">
                طلب استشارة
              </Link>
              <Link to="/books" className="btn btn-outline">
                استعراض الإصدارات
              </Link>
            </div>
          </div>

          <div className="surface-panel" style={{ display: 'grid', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.4rem' }}>محطات وأدوار قيادية</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.85rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--line)' }}>
                <Award size={20} color="var(--gold-deep)" style={{ flex: 'none', marginTop: '4px' }} />
                <div>
                  <strong>مستشار رئيسي وعضو مجالس استشارية</strong>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>مرافقة مجالس الإدارة في الشركات العائلية لتفعيل الحوكمة والخطط الاستراتيجية.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.85rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--line)' }}>
                <BookOpen size={20} color="var(--gold-deep)" style={{ flex: 'none', marginTop: '4px' }} />
                <div>
                  <strong>مؤلف سلسلة الإصدارات التنفيذية</strong>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>تأليف مراجع عربية معاصرة في التخطيط، تطوير الأعمال، وصناعة القرار.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <ShieldCheck size={20} color="var(--gold-deep)" style={{ flex: 'none', marginTop: '4px' }} />
                <div>
                  <strong>مدرب ومشرف على برامج القيادات</strong>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>تصميم وتنفيذ ورش قيادية مخصّصة للرؤساء التنفيذيين وفرق الإدارة العليا.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-alt paper-grain">
        <div className="wrap">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.55rem)' }}>منهجية العمل</h2>
          </div>
          <div className="framework-grid">
            {FRAMEWORK.map((item) => (
              <div key={item.step} className="framework-step">
                <span style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.9rem', fontWeight: 700, color: 'var(--gold-deep)' }}>
                  {item.step}
                </span>
                <h3 style={{ fontSize: '1.3rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-soft)', lineHeight: 1.75 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
