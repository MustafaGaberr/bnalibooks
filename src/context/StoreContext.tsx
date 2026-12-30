import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppState,
  Article,
  Book,
  BookFormat,
  ClientReport,
  ConsultingLead,
  CurrencyCode,
  LeadStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  PlatformSettings,
  UserSession,
} from '../types/domain';
import { INITIAL_STATE } from '../data/seedData';
import { clearPersistedState, loadPersistedState, savePersistedState } from '../services/storage';
import { formatMoney } from '../utils/format';

interface CheckoutPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city?: string;
  address?: string;
  paymentMethod: PaymentMethod;
}

interface StoreContextValue {
  state: AppState;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  cartCount: number;
  cartSubtotalSar: number;
  cartHasPrint: boolean;
  cartShippingSar: number;
  cartTotalSar: number;
  formatPrice: (amountSar: number) => string;
  setCurrency: (c: CurrencyCode) => void;
  addToCart: (bookId: string, format: BookFormat, quantity?: number) => void;
  updateCartQty: (bookId: string, format: BookFormat, qty: number) => void;
  removeFromCart: (bookId: string, format: BookFormat) => void;
  clearCart: () => void;
  checkoutOrder: (payload: CheckoutPayload) => Order;
  loginSession: (session: UserSession) => void;
  logoutSession: () => void;
  hasBookAccess: (bookId: string) => boolean;
  getOrderNumberForBook: (bookId: string) => string;
  saveReadingProgress: (bookId: string, chapterIndex: number, canvasPageIndex: number, percent: number) => void;
  submitConsultingLead: (lead: Omit<ConsultingLead, 'id' | 'status' | 'createdAt'>) => ConsultingLead;
  subscribeLeadMagnet: (email: string, name: string, source: string) => void;
  adminUpsertBook: (book: Book) => void;
  adminDeleteBook: (bookId: string) => void;
  adminUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  adminGrantLicense: (email: string, buyerName: string, bookId: string) => void;
  adminToggleLicense: (licenseId: string) => void;
  adminUpdateLeadStatus: (leadId: string, status: LeadStatus, calendarNote?: string) => void;
  adminUpsertReport: (report: ClientReport) => void;
  adminDeleteReport: (reportId: string) => void;
  adminUpsertArticle: (article: Article) => void;
  adminDeleteArticle: (articleId: string) => void;
  adminUpdateSettings: (settings: PlatformSettings) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotalSar = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const book = state.books.find((b) => b.id === item.bookId);
      if (!book) return sum;
      const unit = item.format === 'print' ? book.printPriceSar : book.digitalPriceSar;
      return sum + unit * item.quantity;
    }, 0);
  }, [state.cart, state.books]);

  const cartHasPrint = useMemo(
    () => state.cart.some((item) => item.format === 'print'),
    [state.cart]
  );

  const cartShippingSar = useMemo(() => {
    if (!cartHasPrint || state.cart.length === 0) return 0;
    if (cartSubtotalSar >= state.settings.freeShippingThresholdSar) return 0;
    return state.settings.shippingFlatSar;
  }, [cartHasPrint, state.cart.length, cartSubtotalSar, state.settings]);

  const cartTotalSar = cartSubtotalSar + cartShippingSar;

  const formatPrice = useCallback(
    (amountSar: number) => formatMoney(amountSar, state.currency, state.settings),
    [state.currency, state.settings]
  );

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const addToCart = useCallback(
    (bookId: string, format: BookFormat, quantity = 1) => {
      const book = state.books.find((b) => b.id === bookId);
      if (!book) return;
      setState((prev) => {
        const idx = prev.cart.findIndex((i) => i.bookId === bookId && i.format === format);
        const nextCart = [...prev.cart];
        if (idx >= 0) {
          nextCart[idx] = { ...nextCart[idx], quantity: Math.min(20, nextCart[idx].quantity + quantity) };
        } else {
          nextCart.push({ bookId, format, quantity });
        }
        return { ...prev, cart: nextCart };
      });
      setCartOpen(true);
      showToast(`أُضيف «${book.title}» (${format === 'print' ? 'نسخة ورقية' : 'نسخة رقمية'}) إلى السلة`);
    },
    [state.books, showToast]
  );

  const updateCartQty = useCallback((bookId: string, format: BookFormat, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((i) => !(i.bookId === bookId && i.format === format))
          : prev.cart.map((i) =>
              i.bookId === bookId && i.format === format ? { ...i, quantity: Math.min(20, qty) } : i
            ),
    }));
  }, []);

  const removeFromCart = useCallback((bookId: string, format: BookFormat) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((i) => !(i.bookId === bookId && i.format === format)),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const checkoutOrder = useCallback(
    (payload: CheckoutPayload): Order => {
      const orderNumber = `BAB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const items = state.cart
        .map((ci) => {
          const book = state.books.find((b) => b.id === ci.bookId);
          if (!book) return null;
          return {
            bookId: book.id,
            title: book.title,
            format: ci.format,
            quantity: ci.quantity,
            unitPriceSar: ci.format === 'print' ? book.printPriceSar : book.digitalPriceSar,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const subtotal = items.reduce((s, i) => s + i.unitPriceSar * i.quantity, 0);
      const hasPrint = items.some((i) => i.format === 'print');
      const shipping = hasPrint && subtotal < state.settings.freeShippingThresholdSar ? state.settings.shippingFlatSar : 0;

      const order: Order = {
        id: 'ord-' + Date.now(),
        orderNumber,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail.toLowerCase(),
        customerPhone: payload.customerPhone,
        city: payload.city,
        address: payload.address,
        items,
        currency: state.currency,
        subtotalSar: subtotal,
        shippingSar: shipping,
        totalSar: subtotal + shipping,
        paymentMethod: payload.paymentMethod,
        status: hasPrint ? 'processing' : 'delivered',
        createdAt: new Date().toISOString(),
      };

      const digitalItems = items.filter((i) => i.format === 'digital');
      const newLicenses = digitalItems.map((di) => ({
        id: 'lic-' + Date.now() + '-' + di.bookId,
        email: payload.customerEmail.toLowerCase(),
        buyerName: payload.customerName,
        bookId: di.bookId,
        orderNumber,
        grantedAt: new Date().toISOString(),
        active: true,
      }));

      setState((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        licenses: [...newLicenses, ...prev.licenses],
        cart: [],
        session:
          prev.session.role === 'guest' && digitalItems.length > 0
            ? { role: 'reader', name: payload.customerName, email: payload.customerEmail.toLowerCase() }
            : prev.session,
      }));

      return order;
    },
    [state.cart, state.books, state.currency, state.settings]
  );

  const loginSession = useCallback((session: UserSession) => {
    setState((prev) => ({ ...prev, session }));
  }, []);

  const logoutSession = useCallback(() => {
    setState((prev) => ({ ...prev, session: { role: 'guest', name: '', email: '' } }));
  }, []);

  const hasBookAccess = useCallback(
    (bookId: string) => {
      if (state.session.role === 'admin') return true;
      if (state.session.role === 'guest') return false;
      return state.licenses.some(
        (l) => l.active && l.bookId === bookId && l.email.toLowerCase() === state.session.email.toLowerCase()
      );
    },
    [state.session, state.licenses]
  );

  const getOrderNumberForBook = useCallback(
    (bookId: string) => {
      const lic = state.licenses.find(
        (l) => l.active && l.bookId === bookId && l.email.toLowerCase() === state.session.email.toLowerCase()
      );
      return lic?.orderNumber ?? (state.session.role === 'admin' ? 'ADMIN-PREVIEW' : 'PREVIEW');
    },
    [state.licenses, state.session]
  );

  const saveReadingProgress = useCallback(
    (bookId: string, chapterIndex: number, canvasPageIndex: number, percent: number) => {
      setState((prev) => ({
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [bookId]: {
            chapterIndex,
            canvasPageIndex,
            percent: Math.max(0, Math.min(100, Math.round(percent))),
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    },
    []
  );

  const submitConsultingLead = useCallback(
    (leadInput: Omit<ConsultingLead, 'id' | 'status' | 'createdAt'>): ConsultingLead => {
      const lead: ConsultingLead = {
        ...leadInput,
        id: 'lead-' + Date.now(),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, leads: [lead, ...prev.leads] }));
      showToast('تم استلام طلب التأهيل الاستشاري بنجاح، وسنتواصل معكم قريباً.');
      return lead;
    },
    [showToast]
  );

  const subscribeLeadMagnet = useCallback(
    (email: string, name: string, source: string) => {
      const clean = email.trim().toLowerCase();
      setState((prev) => {
        if (prev.subscribers.some((s) => s.email === clean)) return prev;
        return {
          ...prev,
          subscribers: [
            { id: 'sub-' + Date.now(), email: clean, name: name.trim() || 'قارئ كريم', source, subscribedAt: new Date().toISOString() },
            ...prev.subscribers,
          ],
        };
      });
      showToast('تم تسجيل بريدك الإلكتروني بنجاح. يمكنك الآن تصفّح الفصل المجاني.');
    },
    [showToast]
  );

  const adminUpsertBook = useCallback(
    (book: Book) => {
      setState((prev) => {
        const exists = prev.books.some((b) => b.id === book.id);
        return {
          ...prev,
          books: exists ? prev.books.map((b) => (b.id === book.id ? book : b)) : [book, ...prev.books],
        };
      });
      showToast('تم حفظ بيانات الإصدار بنجاح.');
    },
    [showToast]
  );

  const adminDeleteBook = useCallback(
    (bookId: string) => {
      setState((prev) => ({
        ...prev,
        books: prev.books.filter((b) => b.id !== bookId),
      }));
      showToast('تم حذف الإصدار من الكتالوج.');
    },
    [showToast]
  );

  const adminUpdateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
      }));
      showToast('تم تحديث حالة الطلب.');
    },
    [showToast]
  );

  const adminGrantLicense = useCallback(
    (email: string, buyerName: string, bookId: string) => {
      setState((prev) => ({
        ...prev,
        licenses: [
          {
            id: 'lic-' + Date.now(),
            email: email.trim().toLowerCase(),
            buyerName: buyerName.trim(),
            bookId,
            orderNumber: 'MANUAL-' + Math.floor(100 + Math.random() * 900),
            grantedAt: new Date().toISOString(),
            active: true,
          },
          ...prev.licenses,
        ],
      }));
      showToast('تم منح صلاحية القراءة الرقمية بنجاح.');
    },
    [showToast]
  );

  const adminToggleLicense = useCallback((licenseId: string) => {
    setState((prev) => ({
      ...prev,
      licenses: prev.licenses.map((l) => (l.id === licenseId ? { ...l, active: !l.active } : l)),
    }));
  }, []);

  const adminUpdateLeadStatus = useCallback(
    (leadId: string, status: LeadStatus, calendarNote?: string) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) =>
          l.id === leadId ? { ...l, status, calendarNote: calendarNote ?? l.calendarNote } : l
        ),
      }));
      showToast('تم تحديث حالة طلب الاستشارة.');
    },
    [showToast]
  );

  const adminUpsertReport = useCallback(
    (report: ClientReport) => {
      setState((prev) => {
        const exists = prev.reports.some((r) => r.id === report.id);
        return {
          ...prev,
          reports: exists ? prev.reports.map((r) => (r.id === report.id ? report : r)) : [report, ...prev.reports],
        };
      });
      showToast('تم حفظ بوابة التقرير السرية بنجاح.');
    },
    [showToast]
  );

  const adminDeleteReport = useCallback(
    (reportId: string) => {
      setState((prev) => ({ ...prev, reports: prev.reports.filter((r) => r.id !== reportId) }));
      showToast('تم حذف التقرير.');
    },
    [showToast]
  );

  const adminUpsertArticle = useCallback(
    (article: Article) => {
      setState((prev) => {
        const exists = prev.articles.some((a) => a.id === article.id);
        return {
          ...prev,
          articles: exists ? prev.articles.map((a) => (a.id === article.id ? article : a)) : [article, ...prev.articles],
        };
      });
      showToast('تم حفظ المقال بنجاح.');
    },
    [showToast]
  );

  const adminDeleteArticle = useCallback(
    (articleId: string) => {
      setState((prev) => ({ ...prev, articles: prev.articles.filter((a) => a.id !== articleId) }));
      showToast('تم حذف المقال.');
    },
    [showToast]
  );

  const adminUpdateSettings = useCallback(
    (settings: PlatformSettings) => {
      setState((prev) => ({ ...prev, settings }));
      showToast('تم حفظ إعدادات النظام وبوابات الدفع.');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    clearPersistedState();
    setState(INITIAL_STATE);
    showToast('تمت إعادة تعيين البيانات التجريبية.');
  }, [showToast]);

  const value: StoreContextValue = {
    state,
    cartOpen,
    setCartOpen,
    toastMessage,
    showToast,
    cartCount,
    cartSubtotalSar,
    cartHasPrint,
    cartShippingSar,
    cartTotalSar,
    formatPrice,
    setCurrency,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    checkoutOrder,
    loginSession,
    logoutSession,
    hasBookAccess,
    getOrderNumberForBook,
    saveReadingProgress,
    submitConsultingLead,
    subscribeLeadMagnet,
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
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
