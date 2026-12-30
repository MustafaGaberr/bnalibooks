import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  FileCode2,
  FileText,
  Lock,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';
import { LEAD_STATUS_LABELS, ORDER_STATUS_LABELS, formatArabicDate } from '../utils/format';
import type { Book, ClientReport, CoverTheme, CurrencyCode, LeadStatus, OrderStatus } from '../types/domain';

type AdminTab = 'books' | 'orders' | 'leads' | 'reports' | 'cms' | 'settings';

const TABS: { id: AdminTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'books', label: 'الإصدارات', icon: BookOpen },
  { id: 'orders', label: 'الطلبات والتراخيص', icon: ShoppingCart },
  { id: 'leads', label: 'الاستشارات', icon: Briefcase },
  { id: 'reports', label: 'تقارير العملاء', icon: FileCode2 },
  { id: 'cms', label: 'المقالات والنشرة', icon: FileText },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

export function AdminDashboardPage() {
  const {
    state,
    formatPrice,
    adminUpsertBook,
    adminDeleteBook,
    adminUpdateOrderStatus,
    adminGrantLicense,
    adminToggleLicense,
    adminUpdateLeadStatus,
    adminUpsertReport,
    adminDeleteReport,
    adminUpsertArticle,
    adminDeleteArticle,
    adminUpdateSettings,
    resetDemoData,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('books');

  // Add Book Form state
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookSub, setNewBookSub] = useState('');
  const [newBookCat, setNewBookCat] = useState('التخطيط الاستراتيجي');
  const [newBookPrint, setNewBookPrint] = useState(120);
  const [newBookDigital, setNewBookDigital] = useState(75);
  const [newBookTheme, setNewBookTheme] = useState<CoverTheme>('emerald');

  // Manual License state
  const [licEmail, setLicEmail] = useState('');
  const [licName, setLicName] = useState('');
  const [licBookId, setLicBookId] = useState(state.books[0]?.id ?? '');

  // New Client Portal Report state
  const [repClient, setRepClient] = useState('');
  const [repTitle, setRepTitle] = useState('');
  const [repSlug, setRepSlug] = useState('');
  const [repPass, setRepPass] = useState('CLIENT2026');
  const [repHtml, setRepHtml] = useState('');

  // New Article state
  const [artTitle, setArtTitle] = useState('');
  const [artCat, setArtCat] = useState('التخطيط الاستراتيجي');
  const [artBody, setArtBody] = useState('');

  const handleAddBook = (e: FormEvent) => {
    e.preventDefault();
    if (!newBookTitle.trim()) return;
    const slug = 'book-' + Date.now();
    const book: Book = {
      id: 'b-' + Date.now(),
      slug,
      title: newBookTitle.trim(),
      subtitle: newBookSub.trim() || 'إصدار تنفيذي متخصص',
      author: 'د. بشير بن علي',
      category: newBookCat,
      year: new Date().getFullYear(),
      pages: 220,
      isbn: `978-603-8412-${Math.floor(10 + Math.random() * 89)}-0`,
      description: newBookSub.trim() || 'إصدار جديد مضاف من لوحة التحكم الإدارية.',
      coverTheme: newBookTheme,
      spineColor: '#122927',
      printPriceSar: Number(newBookPrint),
      digitalPriceSar: Number(newBookDigital),
      formats: ['print', 'digital'],
      featured: true,
      toc: [{ number: '٠١', title: 'الفصل الأول: المدخل التنفيذي', summary: 'ملخص تمهيدي للإصدار.' }],
      sampleSpreadPages: [
        { pageNum: 1, chapterLabel: 'الفصل الأول', heading: newBookTitle.trim(), paragraphs: [newBookSub.trim() || 'نص تمهيدي مضاف من لوحة التحكم.'] },
      ],
      chapters: [
        { id: 'c1', title: 'الفصل الأول', content: [newBookSub.trim() || 'محتوى رقمي مبدئي قابل للتحديث من لوحة التحكم.'] },
      ],
      canvasPages: [
        { pageNum: 1, title: newBookTitle.trim(), section: 'الفصل الأول', body: [newBookSub.trim() || 'صفحة Canvas محمية مبدئية.'] },
      ],
    };
    adminUpsertBook(book);
    setNewBookTitle('');
    setNewBookSub('');
  };

  const handleUploadHtml = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setRepHtml(reader.result);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCreateReport = (e: FormEvent) => {
    e.preventDefault();
    if (!repClient.trim() || !repTitle.trim()) return;
    const cleanSlug =
      (repSlug.trim() || `report-${Date.now()}`).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const report: ClientReport = {
      id: 'rep-' + Date.now(),
      slug: cleanSlug,
      clientName: repClient.trim(),
      title: repTitle.trim(),
      passcode: repPass.trim() || 'BINA2026',
      updatedAt: new Date().toISOString().slice(0, 10),
      mode: repHtml.trim() ? 'html' : 'structured',
      customHtml: repHtml.trim() || undefined,
      sections: repHtml.trim()
        ? []
        : [
            {
              id: 'summary',
              title: 'الملخص التنفيذي',
              summary: 'تم إنشاء هذا التقرير عبر لوحة إدارة بوابة العملاء.',
              paragraphs: ['يمكن تحديث بنود الدراسة أو رفع ملف HTML مخصّص كامل من لوحة التحكم.'],
            },
          ],
    };
    adminUpsertReport(report);
    setRepClient('');
    setRepTitle('');
    setRepSlug('');
    setRepHtml('');
  };

  const handleAddArticle = (e: FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artBody.trim()) return;
    adminUpsertArticle({
      id: 'art-' + Date.now(),
      slug: 'article-' + Date.now(),
      title: artTitle.trim(),
      category: artCat,
      excerpt: artBody.trim().slice(0, 130) + '...',
      readTime: '٤ دقائق قراءة',
      publishedAt: new Date().toISOString().slice(0, 10),
      body: artBody.trim().split(/\n+/).filter(Boolean),
    });
    setArtTitle('');
    setArtBody('');
  };

  const exportSubscribersCsv = () => {
    const rows = [
      ['الاسم', 'البريد الإلكتروني', 'المصدر', 'التاريخ'].join(','),
      ...state.subscribers.map((s) => `"${s.name}","${s.email}","${s.source}","${s.subscribedAt}"`),
    ].join('\n');
    const blob = new Blob(['\uFEFF' + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'binalibooks-subscribers.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const totalRevenueSar = state.orders.reduce((s, o) => s + o.totalSar, 0);

  return (
    <div className="admin-shell">
      {/* Desktop Sidebar */}
      <aside className="admin-sidebar">
        <Link to="/">
          <BrandLogo light />
        </Link>
        <nav className="admin-nav" aria-label="وحدات لوحة التحكم">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`admin-nav-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={17} />
                {t.label}
              </button>
            );
          })}
        </nav>
        <div style={{ marginTop: 'auto', display: 'grid', gap: '0.5rem' }}>
          <Link to="/" className="btn btn-outline-light btn-sm" style={{ width: '100%' }}>
            <ArrowRight size={15} />
            عرض الواجهة الأمامية
          </Link>
          <button type="button" className="btn btn-sm" style={{ color: 'rgba(250,246,238,0.65)', width: '100%' }} onClick={resetDemoData}>
            <RotateCcw size={14} />
            إعادة تعيين التجربة
          </button>
        </div>
      </aside>

      <div>
        {/* Mobile Tab Rail */}
        <div className="admin-mobile-tabs">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <main className="admin-main">
          <div className="admin-header">
            <div>
              <span className="badge badge-gold">لوحة التحكم</span>
              <h1 style={{ marginTop: '0.35rem' }}>{TABS.find((x) => x.id === tab)?.label}</h1>
            </div>
            <Link to="/" className="btn btn-outline btn-sm">العودة للموقع</Link>
          </div>

          <div className="admin-kpi-row">
            <div className="admin-kpi-card">
              <span>إجمالي المبيعات</span>
              <b className="tabular">{formatPrice(totalRevenueSar)}</b>
            </div>
            <div className="admin-kpi-card">
              <span>الإصدارات</span>
              <b className="tabular">{state.books.length}</b>
            </div>
            <div className="admin-kpi-card">
              <span>طلبات الاستشارة</span>
              <b className="tabular">{state.leads.length}</b>
            </div>
            <div className="admin-kpi-card">
              <span>تقارير العملاء</span>
              <b className="tabular">{state.reports.length}</b>
            </div>
          </div>

          {/* 1. BOOKS & READER */}
          {tab === 'books' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>الإصدار</th>
                      <th>التصنيف</th>
                      <th>سعر الورقي</th>
                      <th>سعر الرقمي</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.books.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.title}</strong></td>
                        <td><span className="badge badge-ink">{b.category}</span></td>
                        <td className="tabular">{formatPrice(b.printPriceSar)}</td>
                        <td className="tabular">{formatPrice(b.digitalPriceSar)}</td>
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
                          <Link to={`/reader/${b.slug}`} className="btn btn-outline btn-sm">القارئ</Link>
                          <button type="button" className="btn btn-sm" style={{ color: 'var(--crimson)' }} aria-label={`حذف ${b.title}`} onClick={() => adminDeleteBook(b.id)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form className="surface-panel" onSubmit={handleAddBook} style={{ display: 'grid', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.35rem' }}>إضافة إصدار جديد</h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="ab-title">عنوان الكتاب</label>
                    <input id="ab-title" required value={newBookTitle} onChange={(e) => setNewBookTitle(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="ab-cat">التصنيف</label>
                    <input id="ab-cat" value={newBookCat} onChange={(e) => setNewBookCat(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="ab-sub">العنوان الفرعي / النبذة</label>
                  <input id="ab-sub" value={newBookSub} onChange={(e) => setNewBookSub(e.target.value)} />
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="ab-pr">سعر الورقي (ر.س)</label>
                    <input id="ab-pr" type="number" value={newBookPrint} onChange={(e) => setNewBookPrint(+e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="ab-dg">سعر الرقمي (ر.س)</label>
                    <input id="ab-dg" type="number" value={newBookDigital} onChange={(e) => setNewBookDigital(+e.target.value)} />
                  </div>
                </div>
                <div className="field" style={{ maxWidth: '240px' }}>
                  <label htmlFor="ab-theme">لون الغلاف التنفيذي</label>
                  <select id="ab-theme" value={newBookTheme} onChange={(e) => setNewBookTheme(e.target.value as CoverTheme)}>
                    <option value="emerald">أخضر ملكي داكن</option>
                    <option value="navy">كحلي نجدي</option>
                    <option value="burgundy">عنابي تراثي</option>
                    <option value="obsidian">أسود دافئ</option>
                    <option value="slate">أردوازي برونزي</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
                  <Plus size={16} />
                  إضافة الإصدار للكتالوج
                </button>
              </form>
            </div>
          )}

          {/* 2. ORDERS & LICENSES */}
          {tab === 'orders' && (
            <div style={{ display: 'grid', gap: '1.6rem' }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>رقم الطلب</th>
                      <th>العميل</th>
                      <th>المدينة</th>
                      <th>الإجمالي</th>
                      <th>حالة الطلب</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="tabular"><strong>{ord.orderNumber}</strong></td>
                        <td>{ord.customerName}<br /><small dir="ltr" style={{ color: 'var(--ink-muted)' }}>{ord.customerEmail}</small></td>
                        <td>{ord.city ?? 'رقمي فقط'}</td>
                        <td className="tabular"><strong>{formatPrice(ord.totalSar)}</strong></td>
                        <td>
                          <select
                            value={ord.status}
                            onChange={(e) => adminUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                            style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid var(--line-strong)' }}
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="surface-panel" style={{ display: 'grid', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.35rem' }}>تراخيص القراءة الرقمية ({state.licenses.length})</h2>
                <form
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!licEmail || !licBookId) return;
                    adminGrantLicense(licEmail, licName || 'قارئ مضاف يدوياً', licBookId);
                    setLicEmail('');
                    setLicName('');
                  }}
                >
                  <div className="field">
                    <label>الاسم</label>
                    <input value={licName} onChange={(e) => setLicName(e.target.value)} placeholder="اسم القارئ" />
                  </div>
                  <div className="field">
                    <label>البريد الإلكتروني</label>
                    <input type="email" required dir="ltr" style={{ textAlign: 'right' }} value={licEmail} onChange={(e) => setLicEmail(e.target.value)} placeholder="reader@company.sa" />
                  </div>
                  <div className="field">
                    <label>الكتاب</label>
                    <select value={licBookId} onChange={(e) => setLicBookId(e.target.value)}>
                      {state.books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-gold">منح ترخيص قراءة</button>
                </form>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>القارئ</th><th>الإصدار</th><th>رقم الطلب</th><th>الحالة</th></tr>
                    </thead>
                    <tbody>
                      {state.licenses.map((l) => (
                        <tr key={l.id}>
                          <td>{l.buyerName}<br /><small dir="ltr">{l.email}</small></td>
                          <td>{state.books.find((b) => b.id === l.bookId)?.title ?? l.bookId}</td>
                          <td className="tabular">{l.orderNumber}</td>
                          <td>
                            <button
                              type="button"
                              className={`badge ${l.active ? 'badge-ok' : 'badge-crimson'}`}
                              onClick={() => adminToggleLicense(l.id)}
                            >
                              {l.active ? 'مفعّل (إيقاف؟)' : 'موقوف (تفعيل؟)'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. B2B CONSULTING LEADS */}
          {tab === 'leads' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>الشركة / القطاع</th>
                    <th>مقدّم الطلب</th>
                    <th>التحدي والميزانية</th>
                    <th>الفترة</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {state.leads.map((ld) => (
                    <tr key={ld.id}>
                      <td><strong>{ld.companyName}</strong><br /><small style={{ color: 'var(--ink-muted)' }}>{ld.sector} · {ld.teamSize}</small></td>
                      <td>{ld.contactName}<br /><small dir="ltr">{ld.contactEmail}</small></td>
                      <td style={{ maxWidth: '280px' }}>{ld.challenge}<br /><small className="badge badge-gold" style={{ marginTop: '4px' }}>{ld.budget}</small></td>
                      <td>{ld.preferredQuarter}<br /><small>{formatArabicDate(ld.createdAt)}</small></td>
                      <td>
                        <select
                          value={ld.status}
                          onChange={(e) => adminUpdateLeadStatus(ld.id, e.target.value as LeadStatus)}
                          style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid var(--line-strong)' }}
                        >
                          {Object.entries(LEAD_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>{v}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. HIDDEN HTML CLIENT REPORTS */}
          {tab === 'reports' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>العميل</th>
                      <th>عنوان التقرير</th>
                      <th>الرابط السري</th>
                      <th>رمز الدخول</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.reports.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.clientName}</strong></td>
                        <td>{r.title} <span className="badge badge-ink">{r.mode === 'html' ? 'HTML' : 'منظّم'}</span></td>
                        <td><code dir="ltr">/portal/{r.slug}</code></td>
                        <td><strong dir="ltr">{r.passcode}</strong></td>
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
                          <Link to={`/portal/${r.slug}`} className="btn btn-outline btn-sm">
                            <Lock size={14} />
                            فتح
                          </Link>
                          <button type="button" className="btn btn-sm" style={{ color: 'var(--crimson)' }} onClick={() => adminDeleteReport(r.id)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form className="surface-panel" onSubmit={handleCreateReport} style={{ display: 'grid', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.35rem' }}>إنشاء بوابة تقرير عميل جديدة (أو رفع ملف HTML)</h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label>اسم العميل / الشركة</label>
                    <input required value={repClient} onChange={(e) => setRepClient(e.target.value)} placeholder="شركة النخبة القابضة" />
                  </div>
                  <div className="field">
                    <label>عنوان التقرير</label>
                    <input required value={repTitle} onChange={(e) => setRepTitle(e.target.value)} placeholder="تقرير التشخيص الاستراتيجي ٢٠٢٧" />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>الرابط المختصر (Slug)</label>
                    <input dir="ltr" style={{ textAlign: 'right' }} value={repSlug} onChange={(e) => setRepSlug(e.target.value)} placeholder="elite-holding-2027" />
                  </div>
                  <div className="field">
                    <label>رمز المرور (Passcode)</label>
                    <input dir="ltr" style={{ textAlign: 'right' }} value={repPass} onChange={(e) => setRepPass(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>رفع ملف HTML (اختياري)</label>
                  <label className="btn btn-outline btn-sm" style={{ width: 'fit-content', cursor: 'pointer' }}>
                    <Upload size={15} />
                    اختر ملف .html
                    <input type="file" accept=".html,.htm" hidden onChange={handleUploadHtml} />
                  </label>
                  {repHtml && <span className="badge badge-ok" style={{ width: 'fit-content' }}>تم تحميل ملف HTML ({repHtml.length} حرف)</span>}
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
                  حفظ وتوليد الرابط السري
                </button>
              </form>
            </div>
          )}

          {/* 5. CMS & SUBSCRIBERS */}
          {tab === 'cms' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <form className="surface-panel" onSubmit={handleAddArticle} style={{ display: 'grid', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.35rem' }}>نشر مقال جديد</h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label>عنوان المقال</label>
                    <input required value={artTitle} onChange={(e) => setArtTitle(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>التصنيف</label>
                    <input value={artCat} onChange={(e) => setArtCat(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>محتوى المقال</label>
                  <textarea required value={artBody} onChange={(e) => setArtBody(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>نشر المقال</button>
              </form>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>المقال</th><th>التصنيف</th><th>التاريخ</th><th>حذف</th></tr></thead>
                  <tbody>
                    {state.articles.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.title}</strong></td>
                        <td><span className="badge badge-gold">{a.category}</span></td>
                        <td>{formatArabicDate(a.publishedAt)}</td>
                        <td>
                          <button type="button" style={{ color: 'var(--crimson)' }} onClick={() => adminDeleteArticle(a.id)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="surface-panel" style={{ display: 'grid', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h2 style={{ fontSize: '1.35rem' }}>قائمة النشرة البريدية والفصل المجاني ({state.subscribers.length})</h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={exportSubscribersCsv}>تصدير CSV</button>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>الاسم</th><th>البريد</th><th>المصدر</th></tr></thead>
                    <tbody>
                      {state.subscribers.map((s) => (
                        <tr key={s.id}>
                          <td>{s.name}</td>
                          <td dir="ltr">{s.email}</td>
                          <td>{s.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. SETTINGS & PAYMENT */}
          {tab === 'settings' && (
            <div className="surface-panel" style={{ display: 'grid', gap: '1.35rem', maxWidth: '720px' }}>
              <h2 style={{ fontSize: '1.4rem' }}>إعدادات بوابات الدفع والشحن وتعدد العملات</h2>

              <div style={{ display: 'grid', gap: '0.7rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={state.settings.paymentGateways.madaEnabled}
                    onChange={(e) =>
                      adminUpdateSettings({
                        ...state.settings,
                        paymentGateways: { ...state.settings.paymentGateways, madaEnabled: e.target.checked },
                      })
                    }
                  />
                  مدى
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={state.settings.paymentGateways.applePayEnabled}
                    onChange={(e) =>
                      adminUpdateSettings({
                        ...state.settings,
                        paymentGateways: { ...state.settings.paymentGateways, applePayEnabled: e.target.checked },
                      })
                    }
                  />
                  Apple Pay
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={state.settings.paymentGateways.stripeEnabled}
                    onChange={(e) =>
                      adminUpdateSettings({
                        ...state.settings,
                        paymentGateways: { ...state.settings.paymentGateways, stripeEnabled: e.target.checked },
                      })
                    }
                  />
                  البطاقات الائتمانية (Stripe)
                </label>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>تكلفة الشحن الثابتة (ر.س)</label>
                  <input
                    type="number"
                    value={state.settings.shippingFlatSar}
                    onChange={(e) =>
                      adminUpdateSettings({ ...state.settings, shippingFlatSar: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>الشحن المجاني للطلبات فوق (ر.س)</label>
                  <input
                    type="number"
                    value={state.settings.freeShippingThresholdSar}
                    onChange={(e) =>
                      adminUpdateSettings({ ...state.settings, freeShippingThresholdSar: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              <div className="field" style={{ maxWidth: '280px' }}>
                <label>العملة الافتراضية</label>
                <select
                  value={state.settings.defaultCurrency}
                  onChange={(e) =>
                    adminUpdateSettings({ ...state.settings, defaultCurrency: e.target.value as CurrencyCode })
                  }
                >
                  <option value="SAR">الريال السعودي (SAR)</option>
                  <option value="AED">الدرهم الإماراتي (AED)</option>
                  <option value="USD">الدولار الأمريكي (USD)</option>
                </select>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
