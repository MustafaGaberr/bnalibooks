import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function ContactCtaSection() {
  return (
    <section className="contact-cta-section paper-grain" aria-labelledby="contact-cta-heading">
      <div className="wrap contact-cta-inner">
        <span className="contact-cta-eyebrow">
          <i aria-hidden="true" />
          تواصل معنا
        </span>

        <h2 id="contact-cta-heading" className="contact-cta-title">
          هل لديك تحدٍّ مؤسسي
          <br />
          يستحق <em className="contact-cta-emphasis">البناء؟</em>
        </h2>

        <p className="contact-cta-sub">
          شاركنا ما تحتاج إلى هيكلته أو تطويره في مؤسستك، وسنبدأ معك بالأسئلة الصحيحة.
        </p>

        <Link to="/consulting#intake-form" className="btn btn-primary btn-lg contact-cta-btn">
          ناقش مشروعك
          <ArrowLeft size={17} strokeWidth={2} />
        </Link>

        <div className="contact-cta-channels">
          <div className="contact-channel">
            <span>البريد الإلكتروني</span>
            <a href="mailto:info@binalibooks.com" dir="ltr">
              info@binalibooks.com
            </a>
          </div>
          <div className="contact-channel">
            <span>إنستغرام</span>
            <a
              href="https://www.instagram.com/basheerconsult/"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
            >
              @basheerconsult
            </a>
          </div>
          <div className="contact-channel">
            <span>لينكدإن</span>
            <a
              href="https://www.linkedin.com/in/%D8%AF-%D8%A8%D8%B4%D9%8A%D8%B1-%D8%A8%D9%86-%D8%B9%D9%84%D9%8A-2a8a47139/"
              target="_blank"
              rel="noopener noreferrer"
            >
              د. بشير بن علي
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
