import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatArabicDate } from '../utils/format';
import { generateArticlePlaceholderSvg } from '@/utils/articleCoverArt';

export function InsightsPage() {
  const { slug } = useParams();
  const { state } = useStore();
  const [category, setCategory] = useState('الكل');

  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(state.articles.map((a) => a.category)))],
    [state.articles]
  );

  if (slug) {
    const article = state.articles.find((a) => a.slug === slug);
    if (!article) {
      return (
        <main className="band">
          <div className="wrap-narrow">
            <h1>المقال غير موجود</h1>
            <Link to="/insights" className="btn btn-primary">العودة للمقالات</Link>
          </div>
        </main>
      );
    }

    return (
      <main className="band paper-grain">
        <article className="wrap-narrow">
          <Link to="/insights" className="text-link" style={{ marginBottom: '1.5rem' }}>
            <ArrowRight size={15} />
            العودة إلى المقالات والأفكار
          </Link>
          <div className="surface-panel" style={{ padding: 'clamp(1.6rem, 4vw, 3.2rem)' }}>
            <div className="article-meta" style={{ marginBottom: '1rem' }}>
              <span className="badge badge-gold">{article.category}</span>
              <span>{article.readTime}</span>
              <span>{formatArabicDate(article.publishedAt)}</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.55rem)', marginBottom: '1.4rem', lineHeight: 1.32 }}>
              {article.title}
            </h1>
            <div style={{ display: 'grid', gap: '1.2rem' }}>
              {article.body.map((para, i) => (
                <p key={i} style={{ fontFamily: 'var(--font-editorial)', fontSize: '1.2rem', lineHeight: 1.95, color: 'var(--ink-soft)' }}>
                  {para}
                </p>
              ))}
            </div>
            <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>بقلم: د. بشير بن علي</span>
              <Link to="/consulting" className="btn btn-primary btn-sm">مناقشة هذا الموضوع لمؤسستك</Link>
            </div>
          </div>
        </article>
      </main>
    );
  }

  const filtered = state.articles.filter((a) => category === 'الكل' || a.category === category);

  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap">
          <h1>المقالات</h1>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="filter-pills" style={{ marginBottom: '2rem' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${cat === category ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.25rem' }}>
            {filtered.map((art) => {
              const imgSrc =
                art.coverImage ||
                generateArticlePlaceholderSvg({
                  title: art.title,
                  category: art.category,
                  coverTone: art.coverTone,
                });
              return (
                <article key={art.id} className="article-carousel-card">
                  <Link to={`/insights/${art.slug}`} className="article-card-link">
                    <div className="article-card-media img-frame">
                      <img src={imgSrc} alt={art.title} loading="lazy" />
                    </div>
                    <div className="article-card-body">
                      <div className="article-meta">
                        <span className="badge badge-gold">{art.category}</span>
                        <span>{art.readTime}</span>
                      </div>
                      <h3>{art.title}</h3>
                      <p>{art.excerpt}</p>
                      <span className="article-card-date">{formatArabicDate(art.publishedAt)}</span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
