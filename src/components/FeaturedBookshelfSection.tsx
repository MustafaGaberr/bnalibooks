import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import { Bookshelf, type BookshelfBook } from '@/components/ui/beui-bookshelf';
import { useStore } from '@/context/StoreContext';
import { generateBookCoverSvg } from '@/utils/bookCoverArt';
import type { Book, BookFormat } from '@/types/domain';

interface FeaturedBookshelfSectionProps {
  books: Book[];
}

export function FeaturedBookshelfSection({ books }: FeaturedBookshelfSectionProps) {
  const { formatPrice, addToCart } = useStore();
  const [openId, setOpenId] = useState<string | null>(books[0]?.id ?? null);
  const [format, setFormat] = useState<BookFormat>('print');
  const [sound, setSound] = useState(true);

  const shelfBooks = useMemo<BookshelfBook[]>(
    () =>
      books.map((book) => ({
        id: book.id,
        title: book.title,
        author: book.author,
        color: book.spineColor,
        textColor: '#E5D1A4',
        coverImage: generateBookCoverSvg({
          title: book.title,
          subtitle: book.subtitle,
          author: book.author,
          category: book.category,
          year: book.year,
          theme: book.coverTheme,
        }),
        thickness: Math.min(60, Math.max(44, Math.round(book.pages / 5.4))),
      })),
    [books]
  );

  const activeBook = books.find((b) => b.id === openId) ?? null;
  const activePrice = activeBook
    ? format === 'print'
      ? activeBook.printPriceSar
      : activeBook.digitalPriceSar
    : 0;

  return (
    <section className="band paper-grain">
      <div className="wrap">
        <div className="band-head">
          <div>
            <h2>الإصدارات</h2>
          </div>
          <div className="shelf-head-actions">
            <button
              type="button"
              className="shelf-sound-btn"
              aria-label={sound ? 'كتم صوت الرف' : 'تشغيل صوت الرف'}
              aria-pressed={sound}
              title={sound ? 'كتم الصوت' : 'تشغيل الصوت'}
              onClick={() => setSound((s) => !s)}
            >
              {sound ? <Volume2 size={17} strokeWidth={1.8} /> : <VolumeX size={17} strokeWidth={1.8} />}
            </button>
            <Link to="/books" className="text-link">
              جميع الكتب
            </Link>
          </div>
        </div>

        <div className="shelf-showcase">
          <Bookshelf
            books={shelfBooks}
            value={openId}
            onValueChange={setOpenId}
            height={330}
            coverRatio={0.68}
            gap={5}
            openGap={22}
            sound={sound}
            labels={{
              label: 'رف الإصدارات',
              book: '{title}',
              bookWithAuthor: '{title} — {author}',
            }}
          />

          <div className="shelf-base-rail" aria-hidden="true" />

          <div className="shelf-active-bar" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {activeBook ? (
                <motion.div
                  key={activeBook.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.2, 0.72, 0.2, 1] }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1.25rem',
                    width: '100%',
                    flexWrap: 'wrap',
                  }}
                >
                  <div className="shelf-active-meta">
                    <span className="book-category-label">{activeBook.category}</span>
                    <Link to={`/books/${activeBook.slug}`} className="shelf-active-title">
                      {activeBook.title}
                    </Link>
                    <span className="shelf-active-price tabular">{formatPrice(activePrice)}</span>
                  </div>

                  <div className="shelf-active-actions">
                    <div className="shelf-format-pill" role="group" aria-label="اختر الصيغة">
                      <button
                        type="button"
                        className={format === 'print' ? 'active' : ''}
                        aria-pressed={format === 'print'}
                        onClick={() => setFormat('print')}
                      >
                        ورقي
                      </button>
                      <button
                        type="button"
                        className={format === 'digital' ? 'active' : ''}
                        aria-pressed={format === 'digital'}
                        onClick={() => setFormat('digital')}
                      >
                        رقمي
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => addToCart(activeBook.id, format, 1)}
                    >
                      <ShoppingBag size={16} strokeWidth={1.8} />
                      إضافة للسلة
                    </button>

                    <Link to={`/books/${activeBook.slug}`} className="btn btn-outline btn-sm" style={{ minHeight: '46px' }}>
                      تفاصيل الكتاب
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.p
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="shelf-empty-prompt"
                >
                  اختر كتاباً من الرف لعرض سعره
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
