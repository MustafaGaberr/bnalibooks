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
import { ArticlesCarousel } from '../components/ArticlesCarousel';
import { ContactCtaSection } from '../components/ContactCtaSection';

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
  const [leadEmail, setLeadEmail] = useState('');
  const [leadDone, setLeadDone] = useState(false);

  const featuredBooks = state.books.filter((b) => b.featured);
  const flagship = state.books[0];

  const handleLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!leadEmail.trim()) return;
    subscribeLeadMagnet(leadEmail, '', 'الفصل الأول المجاني');
    setLeadDone(true);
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

          <div className="wrap">
            <div className="free-chapter-strip">
              <div className="free-chapter-copy">
                <h3>اقرأ الفصل الأول كاملاً مجاناً</h3>
                <p>يصلك مباشرة على بريدك الإلكتروني.</p>
              </div>
              {leadDone ? (
                <div className="free-chapter-done">
                  <span>تم التسجيل بنجاح.</span>
                  <Link to={`/reader/${state.settings.leadMagnetBookSlug}`} className="btn btn-gold btn-sm">
                    افتح الفصل الأول
                  </Link>
                </div>
              ) : (
                <form className="free-chapter-form" onSubmit={handleLeadSubmit}>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    aria-label="البريد الإلكتروني"
                    placeholder="name@company.sa"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                  />
                  <button type="submit" className="btn btn-gold">
                    إرسال
                  </button>
                </form>
              )}
            </div>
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

      {/* ARTICLES CAROUSEL */}
      <ArticlesCarousel articles={state.articles} />

      {/* MINIMAL CONTACT CTA */}
      <ContactCtaSection />
    </main>
  );
}
