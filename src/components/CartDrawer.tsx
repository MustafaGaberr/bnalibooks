import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { generateBookCoverSvg } from '../utils/bookCoverArt';

export function CartDrawer() {
  const {
    state,
    cartOpen,
    setCartOpen,
    cartSubtotalSar,
    cartHasPrint,
    cartShippingSar,
    cartTotalSar,
    formatPrice,
    updateCartQty,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.toggle('modal-open', cartOpen);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cartOpen) setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات"
      onClick={() => setCartOpen(false)}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>سلة المشتريات</h2>
          <button type="button" className="icon-circle" aria-label="إغلاق السلة" onClick={() => setCartOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {state.cart.length === 0 ? (
            <div style={{ textAlign: 'center', marginBlock: 'auto', display: 'grid', justifyItems: 'center', gap: '1rem', padding: '2rem 1rem' }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  background: 'var(--paper-alt)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--gold-deep)',
                }}
              >
                <ShoppingBag size={28} strokeWidth={1.6} />
              </div>
              <h3 style={{ fontSize: '1.4rem' }}>السلة فارغة</h3>
              <Link
                to="/books"
                className="btn btn-primary"
                onClick={() => setCartOpen(false)}
              >
                استعراض الإصدارات
              </Link>
            </div>
          ) : (
            state.cart.map((item) => {
              const book = state.books.find((b) => b.id === item.bookId);
              if (!book) return null;
              const unitSar = item.format === 'print' ? book.printPriceSar : book.digitalPriceSar;
              const cover = generateBookCoverSvg({
                title: book.title,
                subtitle: book.subtitle,
                author: book.author,
                category: book.category,
                year: book.year,
                theme: book.coverTheme,
              });

              return (
                <div key={`${item.bookId}-${item.format}`} className="cart-item-row">
                  <div className="cart-item-cover img-frame">
                    <img src={cover} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div className="cart-item-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
                      <Link
                        to={`/books/${book.slug}`}
                        className="cart-item-title"
                        onClick={() => setCartOpen(false)}
                      >
                        {book.title}
                      </Link>
                      <button
                        type="button"
                        aria-label={`حذف ${book.title}`}
                        style={{ color: 'var(--crimson)', padding: '2px' }}
                        onClick={() => removeFromCart(item.bookId, item.format)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div>
                      <span className={`badge ${item.format === 'digital' ? 'badge-gold' : 'badge-ink'}`}>
                        {item.format === 'digital' ? 'رقمي' : 'ورقي'}
                      </span>
                    </div>
                    <div className="cart-item-controls">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          aria-label="زيادة الكمية"
                          onClick={() => updateCartQty(item.bookId, item.format, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                        <span className="tabular">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="تقليل الكمية"
                          onClick={() => updateCartQty(item.bookId, item.format, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                      </div>
                      <strong className="tabular">{formatPrice(unitSar * item.quantity)}</strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {state.cart.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-line">
              <span>المجموع الفرعي</span>
              <span className="tabular">{formatPrice(cartSubtotalSar)}</span>
            </div>
            <div className="summary-line">
              <span>الشحن</span>
              <span className="tabular">
                {!cartHasPrint ? 'لا يوجد شحن' : cartShippingSar === 0 ? 'مجاني' : formatPrice(cartShippingSar)}
              </span>
            </div>
            <div className="summary-line total">
              <span>الإجمالي</span>
              <span className="tabular">{formatPrice(cartTotalSar)}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.35rem' }}
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
            >
              إتمام الطلب والدفع
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ width: '100%' }}
              onClick={() => setCartOpen(false)}
            >
              متابعة التصفح
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
