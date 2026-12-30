import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { BooksPage } from './pages/BooksPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConsultingPage } from './pages/ConsultingPage';
import { AboutPage } from './pages/AboutPage';
import { InsightsPage } from './pages/InsightsPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { MyLibraryPage } from './pages/MyLibraryPage';
import { WebReaderPage } from './pages/WebReaderPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { LegalPage } from './pages/LegalPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="page-shell">
      <a href="#main-content" className="skip-link">تخطَّ إلى المحتوى</a>
      <Header />
      <div id="main-content" style={{ flex: 1 }}>
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

function ToastHost() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;
  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <CheckCircle2 size={18} color="var(--gold)" style={{ flex: 'none' }} />
      <span>{toastMessage}</span>
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Standalone full-screen experiences */}
          <Route path="/reader/:slug" element={<WebReaderPage />} />
          <Route path="/portal/:slug" element={<ClientPortalPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />

          {/* Main public layout with sticky header, footer, and cart drawer */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/books/:slug" element={<BookDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/consulting" element={<ConsultingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/:slug" element={<InsightsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/my-library" element={<MyLibraryPage />} />
            <Route path="/portal" element={<ClientPortalPage />} />
            <Route path="/legal/:type" element={<LegalPage />} />
            <Route path="*" element={<HomePage />} />
          </Route>
        </Routes>
        <CartDrawer />
        <ToastHost />
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
