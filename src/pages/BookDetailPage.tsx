import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CodexBook3D } from '../components/CodexBook3D';
import { ChapterSpreadReader } from '../components/ChapterSpreadReader';
import type { BookFormat } from '../types/domain';

export function BookDetailPage() {
  const { slug } = useParams();
  const { state, formatPrice, addToCart, hasBookAccess } = useStore();
  const [format, setFormat] = useState<BookFormat>('print');
  const [qty, setQty] = useState(1);

  const book = state.books.find((b) => b.slug === slug) ?? state.books[0];
  if (!book) {
    return (
      <main className="band">
        <div className="wrap">
          <h1>الإصدار غير موجود</h1>
          <Link to="/books" className="btn btn-primary">العودة إلى الكتب</Link>
        </div>
      </main>
    );
  }

  const owned = hasBookAccess(book.id);
  const priceSar = format === 'print' ? book.printPriceSar : book.digitalPriceSar;

  return (
    <main>
      <section className="band paper-grain">
        <div className="wrap">
          <div style={{ marginBottom: '1.6rem' }}>
            <Link to="/books" className="text-link">
              <ArrowRight size={15} />
              العودة إلى جميع الإصدارات
            </Link>
          </div>

          <div className="book-detail-grid">
            <div className="book-detail-cover">
              <div className="book-detail-3d">
                <CodexBook3D book={book} withFlyleaf />
              </div>
              <a href="#preview-chapter" className="btn btn-outline" style={{ width: 'min(86%, 320px)' }}>
                <BookOpen size={17} />
                معاينة مجانية للفصل الأول
              </a>
              {owned && (
                <Link to={`/reader/${book.slug}`} className="btn btn-gold" style={{ width: 'min(86%, 320px)' }}>
                  افتح النسخة الرقمية في القارئ
                </Link>
              )}
            </div>

            <div>
              <span className="badge badge-gold" style={{ marginBottom: '0.85rem' }}>{book.category}</span>
              <h1 style={{ fontSize: 'clamp(2rem, 3.4vw, 2.9rem)', marginBottom: '0.55rem' }}>{book.title}</h1>
              <p style={{ fontSize: '1.12rem', color: 'var(--gold-deep)', fontWeight: 600, marginBottom: '1rem' }}>
                {book.subtitle}
              </p>
              <p style={{ fontSize: '1rem', color: 'var(--ink-soft)', lineHeight: 1.9, maxWidth: '62ch' }}>
                {book.description}
              </p>

              <div className="specs-grid">
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'block' }}>المؤلف</span>
                  <strong>{book.author}</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'block' }}>عدد الصفحات</span>
                  <strong className="tabular">{book.pages} صفحة</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'block' }}>سنة الإصدار</span>
                  <strong className="tabular">{book.year}</strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'block' }}>الرقم المعياري</span>
                  <strong className="tabular" dir="ltr" style={{ fontSize: '0.85rem' }}>{book.isbn}</strong>
                </div>
              </div>

              <h3 style={{ fontSize: '1.25rem', marginTop: '1.6rem' }}>اختر الصيغة</h3>
              <div className="format-cards">
                <button
                  type="button"
                  className={`format-option-card ${format === 'print' ? 'selected' : ''}`}
                  onClick={() => setFormat('print')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>نسخة ورقية</strong>
                    <span className="tabular" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                      {formatPrice(book.printPriceSar)}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Truck size={14} />
                    شحن لجميع مناطق المملكة
                  </span>
                </button>

                <button
                  type="button"
                  className={`format-option-card ${format === 'digital' ? 'selected' : ''}`}
                  onClick={() => setFormat('digital')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>نسخة رقمية</strong>
                    <span className="tabular" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                      {formatPrice(book.digitalPriceSar)}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <BookOpen size={14} />
                    قراءة مباشرة في مكتبتك
                  </span>
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '1.2rem' }}>
                {format === 'print' && (
                  <div className="qty-stepper" style={{ minHeight: '52px', paddingInline: '0.35rem' }}>
                    <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
                    <span className="tabular">{qty}</span>
                    <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => addToCart(book.id, format, format === 'print' ? qty : 1)}
                >
                  <ShoppingBag size={18} />
                  إضافة إلى السلة · {formatPrice(priceSar * (format === 'print' ? qty : 1))}
                </button>
              </div>

              <div style={{ marginTop: '2.6rem' }}>
                <h2 style={{ fontSize: '1.75rem', marginBottom: '0.8rem' }}>فهرس المحتويات</h2>
                <div className="toc-list">
                  {book.toc.map((item) => (
                    <div key={item.number} className="toc-item">
                      <span className="toc-num">{item.number}</span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '1.02rem', marginBottom: '0.2rem' }}>
                          {item.title}
                        </strong>
                        <span style={{ fontSize: '0.88rem', color: 'var(--ink-soft)' }}>{item.summary}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="preview-chapter" className="band band-alt paper-grain">
        <div className="wrap-narrow">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.4rem)' }}>معاينة الفصل الأول</h2>
          </div>
          <ChapterSpreadReader bookTitle={book.title} pages={book.sampleSpreadPages} />
          <div style={{ textAlign: 'center', marginTop: '1.8rem' }}>
            <Link to={`/reader/${book.slug}`} className="btn btn-gold">
              فتح بوضع القراءة
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
