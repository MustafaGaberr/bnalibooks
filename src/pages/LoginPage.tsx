import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookMarked, LogOut, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function LoginPage() {
  const { state, loginSession, logoutSession, showToast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('reader@binalibooks.com');
  const [password, setPassword] = useState('demo1234');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const isAdmin = email.trim().toLowerCase() === 'admin@binalibooks.com';
    loginSession({
      role: isAdmin ? 'admin' : 'reader',
      name: isAdmin ? 'د. بشير بن علي (الإدارة)' : 'عبدالرحمن السبيعي',
      email: email.trim().toLowerCase(),
    });
    showToast(isAdmin ? 'تم تسجيل الدخول إلى لوحة التحكم.' : 'أهلاً بك في مكتبتك الرقمية.');
    navigate(isAdmin ? '/admin' : '/my-library');
  };

  if (state.session.role !== 'guest') {
    return (
      <main className="band paper-grain">
        <div className="wrap-narrow" style={{ maxWidth: '520px' }}>
          <div className="surface-panel" style={{ textAlign: 'center', display: 'grid', gap: '1rem', padding: '2.5rem 2rem' }}>
            <span className="badge badge-ok" style={{ marginInline: 'auto' }}>جلسة نشطة</span>
            <h1 style={{ fontSize: '1.8rem' }}>{state.session.name}</h1>
            <p dir="ltr" style={{ color: 'var(--ink-muted)' }}>{state.session.email}</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              <Link to="/my-library" className="btn btn-primary">
                <BookMarked size={16} />
                الذهاب إلى مكتبتي
              </Link>
              {state.session.role === 'admin' && (
                <Link to="/admin" className="btn btn-gold">
                  <ShieldCheck size={16} />
                  لوحة التحكم
                </Link>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  logoutSession();
                  showToast('تم تسجيل الخروج بنجاح.');
                }}
              >
                <LogOut size={16} />
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="band paper-grain">
      <div className="wrap-narrow" style={{ maxWidth: '480px' }}>
        <div className="surface-panel" style={{ display: 'grid', gap: '1.25rem', padding: '2.2rem' }}>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '2rem' }}>تسجيل الدخول</h1>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.95rem' }}>
            <div className="field">
              <label htmlFor="lg-email">البريد الإلكتروني</label>
              <input id="lg-email" type="email" required dir="ltr" style={{ textAlign: 'right' }} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="lg-pass">كلمة المرور</label>
              <input id="lg-pass" type="password" required dir="ltr" style={{ textAlign: 'right' }} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              دخول
            </button>
          </form>

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                loginSession({ role: 'reader', name: 'عبدالرحمن السبيعي', email: 'reader@binalibooks.com' });
                navigate('/my-library');
              }}
            >
              <BookMarked size={15} />
              حساب قارئ
            </button>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => {
                loginSession({ role: 'admin', name: 'د. بشير بن علي', email: 'admin@binalibooks.com' });
                navigate('/admin');
              }}
            >
              <ShieldCheck size={15} />
              حساب الإدارة
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
