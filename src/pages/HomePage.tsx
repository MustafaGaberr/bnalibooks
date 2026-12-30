import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Compass,
  GraduationCap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HeroCarousel3D } from '../components/HeroCarousel3D';
import { FeaturedBookshelfSection } from '../components/FeaturedBookshelfSection';
import { BookSamplerSection } from '../components/BookSamplerSection';
import { ChapterSpreadReader } from '../components/ChapterSpreadReader';
import { formatArabicDate } from '../utils/format';

const CONSULTING_PILLARS = [
  {
    icon: Briefcase,
    title: 'تطوير الأعمال',
    desc: 'تصميم قنوات النمو والشراكات وهيكلة العروض المؤسسية.',
  },
  {
    icon: Compass,
    title: 'التخطيط الاستراتيجي',
    desc: 'تحويل الأهداف السنوية إلى مبادرات ومؤشرات أداء واضحة.',
  },
  {
    icon: GraduationCap,
    title: 'التدريب القيادي',
    desc: 'ورش وبرامج تنفيذية لفرق الإدارة العليا والوسطى.',
  },
  {
    icon: Building2,
    title: 'الإشراف المؤسسي',
    desc: 'حوكمة الشركات العائلية ومرافقة اللجان الاستراتيجية.',
  },
];

const PRACTICE_DOMAINS = [
  'التخطيط الاستراتيجي',
  'تطوير الأعمال',
  'الحوكمة',
  'الإشراف المؤسسي',
];

export function HomePage() {
  const { state, subscribeLeadMagnet } = useStore();
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadDone, setLeadDone] = useState(false);

  const featuredBooks = state.books.filter((b) => b.featured);
  const flagship = state.books[0];

  const handleLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!leadEmail.trim()) return;
    subscribeLeadMagnet(leadEmail, leadName, 'فصل مجاني — الصفحة الرئيسية');
    setLeadDone(true);
    setLeadName('');
    setLeadEmail('');
  };

  return (
    <main>
      {/* HERO */}
      <section className="hero-section paper-grain">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 className="hero-title">
              مؤلفات واستشارات في الإدارة والاستراتيجية
            </h1>
            <p className="hero-subtitle">
              إصدارات د. بشير بن علي في التخطيط الاستراتيجي والحوكمة، وبرامج استشارية للشركات
              والقيادات في المملكة والخليج.
            </p>
            <div className="hero-actions">
              <Link to="/books" className="btn btn-primary btn-lg">
                الكتب والإصدارات
              </Link>
              <Link to="/consulting" className="btn btn-outline btn-lg">
                طلب استشارة
              </Link>
            </div>
          </div>

          <HeroCarousel3D books={featuredBooks} />
        </div>
      </section>

      {/* PRACTICE DOMAINS STRIP */}
      <section className="proof-bar" aria-label="مجالات العمل">
        <div className="wrap domains-strip">
          {PRACTICE_DOMAINS.map((domain) => (
            <span key={domain} className="domain-item">
              {domain}
            </span>
          ))}
        </div>
      </section>

      {/* FEATURED BOOKS 3D SHELF */}
      <FeaturedBookshelfSection books={featuredBooks} />

      {/* DARK INTERACTIVE BOOK SAMPLER */}
      <BookSamplerSection books={featuredBooks} />

      {/* OPEN BOOK CHAPTER SPREAD */}
      {flagship && (
        <section className="band band-alt paper-grain">
          <div className="wrap spread-layout">
            <div className="spread-info">
              <h2>الفصل الأول — {flagship.title}</h2>
              <p>{flagship.subtitle}</p>
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                <Link to={`/books/${flagship.slug}`} className="btn btn-primary">
                  تفاصيل الكتاب
                </Link>
                <Link to={`/reader/${flagship.slug}`} className="btn btn-outline">
                  متابعة القراءة
                </Link>
              </div>
            </div>
            <ChapterSpreadReader bookTitle={flagship.title} pages={flagship.sampleSpreadPages} />
          </div>
        </section>
      )}

      {/* CONSULTING OVERVIEW */}
      <section className="band">
        <div className="wrap">
          <div className="band-head">
            <div>
              <h2>الاستشارات المؤسسية</h2>
            </div>
            <Link to="/consulting" className="btn btn-primary">
              الباقات وطلب الاستشارة
            </Link>
          </div>

          <div className="pillars-grid">
            {CONSULTING_PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="pillar-card">
                  <div className="pillar-icon">
                    <Icon size={22} strokeWidth={1.7} />
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INSIGHTS & LEAD MAGNET */}
      <section className="band band-alt paper-grain">
        <div className="wrap insights-lead-grid">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.4rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: 'clamp(1.7rem, 2.5vw, 2.25rem)' }}>المقالات</h2>
              </div>
              <Link to="/insights" className="text-link">جميع المقالات</Link>
            </div>

            <div className="article-list">
              {state.articles.slice(0, 3).map((art) => (
                <Link key={art.id} to={`/insights/${art.slug}`} className="article-card">
                  <div className="article-meta">
                    <span className="badge badge-gold">{art.category}</span>
                    <span>{art.readTime}</span>
                    <span>{formatArabicDate(art.publishedAt)}</span>
                  </div>
                  <h3>{art.title}</h3>
                  <p>{art.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="lead-magnet-box">
            <h3>اقرأ الفصل الأول مجاناً</h3>
            <p>
              سجّل بريدك الإلكتروني للحصول على الفصل الأول من «هندسة النمو المؤسسي» والمقالات الجديدة.
            </p>
            {leadDone ? (
              <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(197,160,89,0.18)', border: '1px solid var(--gold)', display: 'grid', gap: '0.65rem' }}>
                <strong>تم تسجيل بريدك الإلكتروني.</strong>
                <Link to={`/reader/${state.settings.leadMagnetBookSlug}`} className="btn btn-gold btn-sm" style={{ width: 'fit-content' }}>
                  افتح الفصل الأول
                </Link>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
                <div className="field">
                  <label htmlFor="lm-name" style={{ color: 'var(--paper)' }}>الاسم</label>
                  <input
                    id="lm-name"
                    type="text"
                    placeholder="محمد القحطاني"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="lm-email" style={{ color: 'var(--paper)' }}>البريد الإلكتروني</label>
                  <input
                    id="lm-email"
                    type="email"
                    required
                    dir="ltr"
                    style={{ textAlign: 'right' }}
                    placeholder="name@company.sa"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-gold btn-lg" style={{ width: '100%' }}>
                  إرسال الفصل
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
