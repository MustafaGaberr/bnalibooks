import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PAYMENT_LABELS, SAUDI_CITIES } from '../utils/format';
import type { Order, PaymentMethod } from '../types/domain';

export function CheckoutPage() {
  const {
    state,
    cartSubtotalSar,
    cartHasPrint,
    cartShippingSar,
    cartTotalSar,
    formatPrice,
    checkoutOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState(state.session.name || '');
  const [customerEmail, setCustomerEmail] = useState(state.session.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('الرياض');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mada');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (completedOrder) {
    const hasDigital = completedOrder.items.some((i) => i.format === 'digital');
    return (
      <main className="band paper-grain">
        <div className="wrap-narrow">
          <div className="surface-panel" style={{ textAlign: 'center', display: 'grid', justifyItems: 'center', gap: '1.1rem', padding: '3rem 2rem' }}>
            <CheckCircle2 size={54} color="var(--emerald-ok)" strokeWidth={1.6} />
            <span className="badge badge-ok">تم تأكيد الطلب</span>
            <h1 style={{ fontSize: '2.1rem' }}>شكراً لطلبك، {completedOrder.customerName}</h1>
            <p style={{ color: 'var(--ink-soft)', maxWidth: '52ch' }}>
              رقم الطلب <strong className="tabular">{completedOrder.orderNumber}</strong> عبر{' '}
              <strong>{PAYMENT_LABELS[completedOrder.paymentMethod]}</strong> بإجمالي{' '}
              <strong className="tabular">{formatPrice(completedOrder.totalSar)}</strong>.
            </p>
            {hasDigital && (
              <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', background: 'var(--gold-wash)', border: '1px solid var(--gold)', maxWidth: '520px', fontSize: '0.92rem' }}>
                تمت إضافة الكتب الرقمية إلى حساب{' '}
                <strong dir="ltr">{completedOrder.customerEmail}</strong>.
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
              {hasDigital && (
                <Link to="/my-library" className="btn btn-gold btn-lg">
                  الانتقال إلى مكتبتي
                </Link>
              )}
              <Link to="/books" className="btn btn-outline btn-lg">
                العودة إلى الكتب
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (state.cart.length === 0) {
    return (
      <main className="band">
        <div className="wrap-narrow" style={{ textAlign: 'center' }}>
          <h1 style={{ marginBottom: '0.75rem' }}>سلة المشتريات فارغة</h1>
          <p style={{ color: 'var(--ink-muted)', marginBottom: '1.5rem' }}>
            أضف كتاباً ورقياً أو رقمياً للمتابعة إلى صفحة إتمام الطلب.
          </p>
          <Link to="/books" className="btn btn-primary btn-lg">استعراض الإصدارات</Link>
        </div>
      </main>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const order = checkoutOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      city: cartHasPrint ? city : undefined,
      address: cartHasPrint ? address.trim() : undefined,
      paymentMethod,
    });
    setCompletedOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main>
      <section className="page-hero paper-grain">
        <div className="wrap">
          <h1>إتمام الطلب</h1>
        </div>
      </section>

      <section className="band">
        <form className="wrap checkout-grid" onSubmit={handleSubmit}>
          <div className="surface-panel" style={{ display: 'grid', gap: '1.35rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>بيانات المشتري</h2>
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="co-name">الاسم الكامل</label>
                <input
                  id="co-name"
                  required
                  placeholder="الاسم الثنائي أو الثلاثي"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="co-phone">رقم الجوال</label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  dir="ltr"
                  style={{ textAlign: 'right' }}
                  placeholder="05XXXXXXXX"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="co-email">البريد الإلكتروني</label>
              <input
                id="co-email"
                type="email"
                required
                dir="ltr"
                style={{ textAlign: 'right' }}
                placeholder="name@company.sa"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>

            {cartHasPrint && (
              <>
                <h2 style={{ fontSize: '1.5rem', paddingTop: '0.6rem', borderTop: '1px solid var(--line)' }}>
                  عنوان الشحن
                </h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="co-city">المدينة</label>
                    <select id="co-city" value={city} onChange={(e) => setCity(e.target.value)}>
                      {SAUDI_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="co-address">الحي والشارع / العنوان الوطني</label>
                    <input
                      id="co-address"
                      required
                      placeholder="مثال: حي الملقا، طريق أنس بن مالك"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <h2 style={{ fontSize: '1.5rem', paddingTop: '0.6rem', borderTop: '1px solid var(--line)' }}>
              طريقة الدفع
            </h2>
            <div className="payment-methods">
              {state.settings.paymentGateways.madaEnabled && (
                <button
                  type="button"
                  className={`payment-card ${paymentMethod === 'mada' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('mada')}
                >
                  <span>مدى</span>
                </button>
              )}
              {state.settings.paymentGateways.applePayEnabled && (
                <button
                  type="button"
                  className={`payment-card ${paymentMethod === 'apple_pay' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('apple_pay')}
                >
                  <span>Apple Pay</span>
                </button>
              )}
              {state.settings.paymentGateways.stripeEnabled && (
                <button
                  type="button"
                  className={`payment-card ${paymentMethod === 'stripe' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('stripe')}
                >
                  <span>بطاقة ائتمانية</span>
                </button>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              تأكيد الطلب · {formatPrice(cartTotalSar)}
            </button>
          </div>

          <aside className="surface-panel" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.45rem' }}>ملخص الطلب</h2>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {state.cart.map((ci) => {
                const book = state.books.find((b) => b.id === ci.bookId);
                if (!book) return null;
                const unit = ci.format === 'print' ? book.printPriceSar : book.digitalPriceSar;
                return (
                  <div key={`${ci.bookId}-${ci.format}`} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--line)' }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.96rem' }}>{book.title}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        {ci.format === 'digital' ? 'نسخة رقمية' : 'نسخة ورقية'} × {ci.quantity}
                      </span>
                    </div>
                    <strong className="tabular">{formatPrice(unit * ci.quantity)}</strong>
                  </div>
                );
              })}
            </div>
            <div className="summary-line">
              <span>المجموع الفرعي</span>
              <span className="tabular">{formatPrice(cartSubtotalSar)}</span>
            </div>
            <div className="summary-line">
              <span>الشحن</span>
              <span className="tabular">{cartShippingSar === 0 ? 'مجاني' : formatPrice(cartShippingSar)}</span>
            </div>
            <div className="summary-line total">
              <span>الإجمالي النهائي</span>
              <span className="tabular">{formatPrice(cartTotalSar)}</span>
            </div>
          </aside>
        </form>
      </section>
    </main>
  );
}
