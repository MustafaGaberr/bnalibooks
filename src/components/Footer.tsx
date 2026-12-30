import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5S4.14 7.5 5.25 7.5 7.25 6.61 7.25 5.5 6.36 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.25 8.22C14.37 8.22 13.48 9.25 13 10.01V8.5H9.63C9.68 9.48 9.63 19.5 9.63 19.5H13V13.36C13 13.02 13.03 12.69 13.13 12.45C13.4 11.78 14.01 11.09 15.05 11.09C16.39 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-about">
            <Link to="/">
              <BrandLogo light />
            </Link>
            <p>
              إصدارات واستشارات في الإدارة والاستراتيجية والحوكمة — د. بشير بن علي.
            </p>
            <div className="footer-socials" aria-label="حسابات التواصل">
              <a
                href="https://www.instagram.com/basheerconsult/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="إنستغرام"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.linkedin.com/in/%D8%AF-%D8%A8%D8%B4%D9%8A%D8%B1-%D8%A8%D9%86-%D8%B9%D9%84%D9%8A-2a8a47139/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="لينكدإن"
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>أقسام المنصة</h4>
            <ul>
              <li><Link to="/books">الكتب والإصدارات</Link></li>
              <li><Link to="/consulting">الاستشارات المؤسسية</Link></li>
              <li><Link to="/about">عن المستشار</Link></li>
              <li><Link to="/insights">المقالات</Link></li>
              <li><Link to="/contact">تواصل معنا</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>الحساب</h4>
            <ul>
              <li><Link to="/my-library">مكتبتي</Link></li>
              <li><Link to="/login">تسجيل الدخول</Link></li>
              <li><Link to="/portal">تقارير العملاء</Link></li>
              <li><Link to="/admin">الإدارة</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>السياسات والشروط</h4>
            <ul>
              <li><Link to="/legal/privacy">سياسة الخصوصية</Link></li>
              <li><Link to="/legal/terms">الشروط والأحكام</Link></li>
              <li><Link to="/legal/shipping">سياسة الشحن والاسترجاع</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} د. بشير بن علي — BIN ALI BOOKS (binalibooks.com). جميع الحقوق محفوظة.</span>
          <button
            type="button"
            className="text-link text-link-light"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            العودة للأعلى
            <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
