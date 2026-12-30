import { useParams } from 'react-router-dom';

const LEGAL_CONTENT: Record<string, { title: string; updated: string; sections: { heading: string; text: string }[] }> = {
  privacy: {
    title: 'سياسة الخصوصية وحماية البيانات',
    updated: 'ديسمبر ٢٠٢٦',
    sections: [
      {
        heading: '١. جمع البيانات واستخدامها',
        text: 'تجمع منصة BIN ALI BOOKS البيانات الأساسية اللازمة لإتمام طلبات الكتب الورقية، تفعيل تراخيص القراءة الرقمية، ومعالجة طلبات الاستشارات المؤسسية بما يتوافق مع نظام حماية البيانات الشخصية في المملكة العربية السعودية.',
      },
      {
        heading: '٢. العلامة المائية الرقمية',
        text: 'تظهر بيانات المشتري (الاسم، البريد الإلكتروني، رقم الطلب) كعلامة مائية ديناميكية داخل القارئ الرقمي المحمي لحفظ حقوق الملكية الفكرية ومنع التداول غير المصرح به.',
      },
      {
        heading: '٣. سرية تقارير العملاء',
        text: 'جميع تقارير البوابة الخاصة تُحجب عن محركات البحث عبر وسم noindex، وتُحمى برمز وصول مستقل لكل جهة مستفيدة.',
      },
    ],
  },
  terms: {
    title: 'الشروط والأحكام',
    updated: 'ديسمبر ٢٠٢٦',
    sections: [
      {
        heading: '١. ترخيص النسخ الرقمية',
        text: 'يمنح شراء النسخة الرقمية حق القراءة الشخصية داخل المتصفح عبر حساب العميل فقط، ولا يُعد بيعاً لحق إعادة النشر أو النسخ أو الطباعة أو التحويل لملفات PDF.',
      },
      {
        heading: '٢. الاستشارات المؤسسية',
        text: 'تُعتبر نماذج التأهيل طلبات مبدئية لدراسة الملاءمة ولا تُلزم أياً من الطرفين قبل توقيع اتفاقية نطاق العمل المعتمدة.',
      },
    ],
  },
  shipping: {
    title: 'سياسة الشحن والاسترجاع',
    updated: 'ديسمبر ٢٠٢٦',
    sections: [
      {
        heading: '١. الشحن داخل المملكة والخليج',
        text: 'تُشحن النسخ الورقية خلال ٢–٤ أيام عمل للمدن الرئيسية في المملكة، وخلال ٥–٨ أيام عمل لدول الخليج العربي عبر شركات الشحن المعتمدة.',
      },
      {
        heading: '٢. الاستبدال والاسترجاع',
        text: 'يُقبل استرجاع أو استبدال النسخ الورقية غير المستخدمة خلال ٧ أيام من تاريخ الاستلام، أو فوراً في حال وجود عيب طباعي. أما النسخ الرقمية فلا تُسترجع بعد تفعيل صلاحية القراءة في الحساب.',
      },
    ],
  },
};

export function LegalPage() {
  const { type = 'privacy' } = useParams();
  const doc = LEGAL_CONTENT[type] ?? LEGAL_CONTENT.privacy;

  return (
    <main className="band paper-grain">
      <div className="wrap-narrow">
        <div className="surface-panel" style={{ padding: 'clamp(1.6rem, 4vw, 3rem)', display: 'grid', gap: '1.5rem' }}>
          <div>
            <span className="badge badge-ink">آخر تحديث: {doc.updated}</span>
            <h1 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', marginTop: '0.7rem' }}>{doc.title}</h1>
          </div>
          {doc.sections.map((s) => (
            <section key={s.heading} style={{ display: 'grid', gap: '0.45rem' }}>
              <h2 style={{ fontSize: '1.35rem' }}>{s.heading}</h2>
              <p style={{ color: 'var(--ink-soft)', lineHeight: 1.85 }}>{s.text}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
