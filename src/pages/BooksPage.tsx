import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CodexBook3D } from '../components/CodexBook3D';
import type { BookFormat } from '../types/domain';

export function BooksPage() {
  const { state, formatPrice, addToCart } = useStore();
  const [category, setCategory] = useState('الكل');
  const [query, setQuery] = useState('');
  const [selectedFormats, setSelectedFormats] = useState<Record<string, BookFormat>>({});

  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(state.books.map((b) => b.category)))],
    [state.books]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.books.filter((b) => {
      const catOk = category === 'الكل' || b.category === category;
      const qOk =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [state.books, category, query]);

  const getFmt = (bookId: string): BookFormat => selectedFormats[bookId] ?? 'digital';

  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap">
          <h1>الكتب والإصدارات</h1>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="filters-bar">
            <div className="filter-pills" role="tablist" aria-label="تصنيفات الكتب">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={cat === category}
                  className={`filter-pill ${cat === category ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="field" style={{ minWidth: '240px' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', insetInlineStart: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }}
                />
                <input
                  type="search"
                  placeholder="ابحث باسم الكتاب أو المجال..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{ paddingInlineStart: '2.3rem', minHeight: '42px' }}
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="surface-panel" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>لا توجد إصدارات مطابقة للبحث</h3>
              <p style={{ color: 'var(--ink-muted)', marginBottom: '1rem' }}>جرّب تعديل كلمة البحث أو اختيار تصنيف آخر.</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setCategory('الكل');
                  setQuery('');
                }}
              >
                عرض جميع الإصدارات
              </button>
            </div>
          ) : (
            <div className="catalog-grid">
              {filtered.map((book) => {
                const fmt = getFmt(book.id);
                const activePrice = fmt === 'print' ? book.printPriceSar : book.digitalPriceSar;

                return (
                  <article key={book.id} className="catalog-card">
                    <Link to={`/books/${book.slug}`} className="catalog-cover-wrap">
                      <span className="shelf-book-inner">
                        <CodexBook3D book={book} />
                      </span>
                    </Link>

                    <div style={{ display: 'grid', gap: '0.35rem', flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="book-category-label">{book.category}</span>
                        <span className="tabular" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                          {book.pages} صفحة · {book.year}
                        </span>
                      </div>
                      <Link to={`/books/${book.slug}`} className="book-title-link" style={{ fontSize: '1.28rem' }}>
                        {book.title}
                      </Link>
                      <p style={{ fontSize: '0.88rem', color: 'var(--ink-soft)', lineHeight: 1.65 }}>
                        {book.subtitle}
                      </p>
                    </div>

                    <div className="format-switcher" role="group" aria-label={`صيغة ${book.title}`}>
                      <button
                        type="button"
                        className={`format-btn ${fmt === 'digital' ? 'active' : ''}`}
                        onClick={() => setSelectedFormats((prev) => ({ ...prev, [book.id]: 'digital' }))}
                      >
                        رقمي ({formatPrice(book.digitalPriceSar)})
                      </button>
                      <button
                        type="button"
                        className={`format-btn ${fmt === 'print' ? 'active' : ''}`}
                        onClick={() => setSelectedFormats((prev) => ({ ...prev, [book.id]: 'print' }))}
                      >
                        ورقي ({formatPrice(book.printPriceSar)})
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '0.55rem' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => addToCart(book.id, fmt, 1)}
                      >
                        <ShoppingBag size={15} />
                        إضافة · {formatPrice(activePrice)}
                      </button>
                      <Link to={`/books/${book.slug}`} className="btn btn-outline btn-sm" aria-label={`تفاصيل ${book.title}`}>
                        <BookOpen size={16} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
