import { Link } from 'react-router-dom';
import { BookOpen, LogOut } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CodexBook3D } from '../components/CodexBook3D';
import { ORDER_STATUS_LABELS, formatArabicDate } from '../utils/format';

export function MyLibraryPage() {
  const { state, loginSession, logoutSession, formatPrice } = useStore();

  if (state.session.role === 'guest') {
    return (
      <main className="band paper-grain">
        <div className="wrap-narrow" style={{ maxWidth: '520px', textAlign: 'center' }}>
          <div className="surface-panel" style={{ padding: '2.8rem 2rem', display: 'grid', justifyItems: 'center', gap: '1rem' }}>
            <h1 style={{ fontSize: '2rem' }}>مكتبتي</h1>
            <p style={{ color: 'var(--ink-soft)' }}>سجّل دخولك للوصول إلى كتبك وطلباتك.</p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link to="/login" className="btn btn-primary btn-lg">تسجيل الدخول</Link>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={() =>
                  loginSession({ role: 'reader', name: 'عبدالرحمن السبيعي', email: 'reader@binalibooks.com' })
                }
              >
                حساب قارئ
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const ownedIds =
    state.session.role === 'admin'
      ? state.books.map((b) => b.id)
      : state.licenses
          .filter((l) => l.active && l.email.toLowerCase() === state.session.email.toLowerCase())
          .map((l) => l.bookId);

  const ownedBooks = state.books.filter((b) => ownedIds.includes(b.id));
  const myOrders = state.orders.filter(
    (o) =>
      state.session.role === 'admin' ||
      o.customerEmail.toLowerCase() === state.session.email.toLowerCase()
  );

  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h1>مكتبتي</h1>
            <p>مرحباً، {state.session.name}</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={logoutSession}>
            <LogOut size={15} />
            تسجيل الخروج
          </button>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 style={{ fontSize: '1.75rem', marginBottom: '1.4rem' }}>الإصدارات الرقمية المفعّلة ({ownedBooks.length})</h2>
          {ownedBooks.length === 0 ? (
            <div className="surface-panel" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <p style={{ color: 'var(--ink-soft)', marginBottom: '1rem' }}>لا توجد كتب رقمية مفعّلة في هذا الحساب بعد.</p>
              <Link to="/books" className="btn btn-primary">تصفّح الكتب الرقمية</Link>
            </div>
          ) : (
            <div className="catalog-grid">
              {ownedBooks.map((book) => {
                const prog = state.readingProgress[book.id];
                const pct = prog?.percent ?? 0;
                return (
                  <article key={book.id} className="catalog-card">
                    <div className="catalog-cover-wrap">
                      <CodexBook3D book={book} />
                    </div>
                    <div>
                      <span className="book-category-label">{book.category}</span>
                      <h3 style={{ fontSize: '1.28rem', marginTop: '0.2rem' }}>{book.title}</h3>
                    </div>
                    <div style={{ display: 'grid', gap: '0.35rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                        <span>تقدّم القراءة</span>
                        <span className="tabular">{pct}%</span>
                      </div>
                      <div className="progress-track" style={{ maxWidth: 'none', background: 'var(--line)' }}>
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <Link to={`/reader/${book.slug}`} className="btn btn-primary" style={{ width: '100%' }}>
                      <BookOpen size={16} />
                      {pct > 0 ? 'متابعة القراءة' : 'فتح الكتاب'}
                    </Link>
                  </article>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: '3.2rem' }}>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1.1rem' }}>سجل الطلبات ({myOrders.length})</h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>رقم الطلب</th>
                    <th>التاريخ</th>
                    <th>الكتب</th>
                    <th>الإجمالي</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {myOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="tabular"><strong>{ord.orderNumber}</strong></td>
                      <td>{formatArabicDate(ord.createdAt)}</td>
                      <td>{ord.items.map((i) => `${i.title} (${i.format === 'digital' ? 'رقمي' : 'ورقي'})`).join('، ')}</td>
                      <td className="tabular"><strong>{formatPrice(ord.totalSar)}</strong></td>
                      <td><span className="badge badge-ok">{ORDER_STATUS_LABELS[ord.status]}</span></td>
                    </tr>
                  ))}
                  {myOrders.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>لا توجد طلبات مسجلة لهذا الحساب.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
