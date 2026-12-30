import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookMarked, Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import type { CurrencyCode } from '../types/domain';

const NAV_LINKS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/books', label: 'الكتب والإصدارات' },
  { to: '/consulting', label: 'الاستشارات' },
  { to: '/about', label: 'عن المستشار' },
  { to: '/insights', label: 'المقالات' },
  { to: '/contact', label: 'تواصل معنا' },
];

export function Header() {
  const { state, cartCount, setCartOpen, setCurrency } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
        <div className="wrap header-inner">
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Link to="/" aria-label="د. بشير بن علي — الرئيسية">
            <BrandLogo />
          </Link>

          <nav className="desktop-nav" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <div className="currency-toggle" role="group" aria-label="العملة">
              {(['SAR', 'AED', 'USD'] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={state.currency === code ? 'active' : ''}
                  aria-pressed={state.currency === code}
                  onClick={() => setCurrency(code)}
                >
                  {code}
                </button>
              ))}
            </div>

            <Link
              to={state.session.role === 'admin' ? '/admin' : state.session.role === 'reader' ? '/my-library' : '/login'}
              className="header-account-btn"
            >
              {state.session.role === 'admin' ? (
                <>
                  <ShieldCheck size={16} />
                  لوحة التحكم
                </>
              ) : (
                <>
                  <BookMarked size={16} />
                  {state.session.role === 'reader' ? 'مكتبتي' : 'دخول'}
                </>
              )}
            </Link>

            <button
              type="button"
              className="cart-trigger"
              aria-label={`سلة المشتريات (${cartCount})`}
              onClick={() => setCartOpen(true)}
            >
              <span className="cart-badge tabular">{cartCount}</span>
              <ShoppingBag size={18} strokeWidth={1.8} />
              <span className="cart-label">السلة</span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <nav className="mobile-nav-drawer" aria-label="قائمة الجوال">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
          <Link to="/my-library">مكتبتي</Link>
          <div className="mobile-nav-extras">
            <div className="currency-toggle currency-toggle-mobile" role="group" aria-label="العملة">
              {(['SAR', 'AED', 'USD'] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={state.currency === code ? 'active' : ''}
                  aria-pressed={state.currency === code}
                  onClick={() => setCurrency(code)}
                >
                  {code}
                </button>
              ))}
            </div>
            <Link to="/login" className="btn btn-primary btn-sm">
              {state.session.role === 'guest' ? 'تسجيل الدخول' : 'حسابي'}
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
