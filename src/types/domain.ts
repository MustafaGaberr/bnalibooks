export type CurrencyCode = 'SAR' | 'AED' | 'USD';

export type BookFormat = 'print' | 'digital';

export type CoverTheme = 'emerald' | 'navy' | 'burgundy' | 'obsidian' | 'slate';

export interface TocItem {
  number: string;
  title: string;
  summary: string;
}

export interface SampleSpreadPage {
  pageNum: number;
  chapterLabel: string;
  heading: string;
  paragraphs: string[];
  pullQuote?: string;
}

export interface DigitalChapter {
  id: string;
  title: string;
  content: string[];
  keyTakeaways?: string[];
}

export interface CanvasPage {
  pageNum: number;
  title: string;
  section: string;
  body: string[];
  diagramCaption?: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  year: number;
  pages: number;
  isbn: string;
  description: string;
  coverTheme: CoverTheme;
  spineColor: string;
  printPriceSar: number;
  digitalPriceSar: number;
  formats: BookFormat[];
  featured: boolean;
  toc: TocItem[];
  sampleSpreadPages: SampleSpreadPage[];
  chapters: DigitalChapter[];
  canvasPages: CanvasPage[];
}

export interface CartItem {
  bookId: string;
  format: BookFormat;
  quantity: number;
}

export type PaymentMethod = 'mada' | 'apple_pay' | 'stripe';

export type OrderStatus = 'processing' | 'shipped' | 'delivered';

export interface OrderItemSnapshot {
  bookId: string;
  title: string;
  format: BookFormat;
  quantity: number;
  unitPriceSar: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city?: string;
  address?: string;
  items: OrderItemSnapshot[];
  currency: CurrencyCode;
  subtotalSar: number;
  shippingSar: number;
  totalSar: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
}

export interface ConsultingService {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  idealFor: string;
  priceLabel: string;
  features: string[];
  featured?: boolean;
}

export type LeadStatus = 'new' | 'qualified' | 'scheduled' | 'closed';

export interface ConsultingLead {
  id: string;
  companyName: string;
  sector: string;
  teamSize: string;
  challenge: string;
  serviceId: string;
  budget: string;
  preferredQuarter: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: LeadStatus;
  calendarNote?: string;
  createdAt: string;
}

export interface PortalMetric {
  label: string;
  value: string;
}

export interface PortalSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  metrics?: PortalMetric[];
}

export interface ClientReport {
  id: string;
  slug: string;
  clientName: string;
  title: string;
  passcode: string;
  updatedAt: string;
  mode: 'structured' | 'html';
  sections: PortalSection[];
  customHtml?: string;
}

export type ArticleTone = 'emerald' | 'navy' | 'sand' | 'espresso' | 'slate';

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  coverImage?: string;
  coverTone?: ArticleTone;
  body: string[];
}

export interface Subscriber {
  id: string;
  email: string;
  name: string;
  source: string;
  subscribedAt: string;
}

export interface DigitalLicense {
  id: string;
  email: string;
  buyerName: string;
  bookId: string;
  orderNumber: string;
  grantedAt: string;
  active: boolean;
}

export interface ReadingProgress {
  chapterIndex: number;
  canvasPageIndex: number;
  percent: number;
  updatedAt: string;
}

export interface UserSession {
  role: 'guest' | 'reader' | 'admin';
  name: string;
  email: string;
}

export interface PlatformSettings {
  defaultCurrency: CurrencyCode;
  rates: Record<CurrencyCode, number>;
  shippingFlatSar: number;
  freeShippingThresholdSar: number;
  paymentGateways: {
    madaEnabled: boolean;
    applePayEnabled: boolean;
    stripeEnabled: boolean;
    mode: 'sandbox' | 'live';
  };
  leadMagnetBookSlug: string;
}

export interface AppState {
  books: Book[];
  cart: CartItem[];
  orders: Order[];
  licenses: DigitalLicense[];
  leads: ConsultingLead[];
  reports: ClientReport[];
  articles: Article[];
  subscribers: Subscriber[];
  session: UserSession;
  currency: CurrencyCode;
  readingProgress: Record<string, ReadingProgress>;
  settings: PlatformSettings;
}
