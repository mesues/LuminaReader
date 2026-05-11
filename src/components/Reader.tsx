import React, { useState, useRef, useEffect } from 'react';
import { pdfService } from '../services/PDFService';
import type { BookContent } from '../services/PDFService';
import { Play, ChevronLeft, ChevronRight, Book } from 'lucide-react';
import SpeedReader from './SpeedReader';
import PageThumbnail from './PageThumbnail';
import styles from './Reader.module.css';

interface ReaderProps {
  book: BookContent;
  onBack: () => void;
}

const Reader: React.FC<ReaderProps> = ({ book, onBack }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isSpeedReading, setIsSpeedReading] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // PDF Dokümanını bir kez yükle
  useEffect(() => {
    const loadDoc = async () => {
      const doc = await pdfService.getDocument(book.pdfData);
      setPdfDoc(doc);
    };
    loadDoc();
  }, [book.pdfData]);

  // Sayfa değiştiğinde en üste kaydır
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTo(0, 0);
    }
  }, [currentPage]);

  return (
    <div className={styles.readerLayout}>
      {/* Sol Panel: Görsel Önizlemeler */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <button onClick={onBack} className={styles.backBtn}>
            <ChevronLeft size={20} /> Kitaplık
          </button>
          <div className={styles.bookTitle}>
            <Book size={18} />
            <h3>{book.title}</h3>
          </div>
        </div>
        <div className={styles.pageList}>
          {pdfDoc && book.pages.map((_, index) => (
            <PageThumbnail 
              key={index}
              pdfDoc={pdfDoc}
              pageNum={index + 1}
              isActive={currentPage === index}
              onClick={() => setCurrentPage(index)}
            />
          ))}
        </div>
      </aside>

      {/* Sağ Panel: İçerik */}
      <main className={styles.contentArea} ref={contentRef}>
        <div className={styles.stickyHeader}>
          <div className={styles.headerControls}>
            <span className={styles.pageIndicator}>Sayfa {currentPage + 1} / {book.pages.length}</span>
            <button 
              className={`${styles.speedReadBtn} ${isSpeedReading ? styles.active : ''}`}
              onClick={() => setIsSpeedReading(!isSpeedReading)}
            >
              <Play size={18} fill="currentColor" /> 
              {isSpeedReading ? 'Okumayı Durdur' : 'Hızlı Okumaya Başla'}
            </button>
          </div>
        </div>

        <div className={styles.contentWrapper}>
          {isSpeedReading && (
            <SpeedReader 
              pages={book.pages} 
              startPageIndex={currentPage} 
              onPageChange={(idx) => setCurrentPage(idx)}
              onClose={() => setIsSpeedReading(false)}
            />
          )}

          <div className={styles.textContent}>
            {book.pages[currentPage].map((line, index) => (
              <p 
                key={index} 
                className={line.isHeader ? styles.headerText : styles.bodyText}
              >
                {line.text}
              </p>
            ))}
          </div>

          <div className={styles.navigation}>
            <button 
              disabled={currentPage === 0} 
              onClick={() => setCurrentPage(p => p - 1)}
            >
              <ChevronLeft /> Önceki Sayfa
            </button>
            <button 
              disabled={currentPage === book.pages.length - 1} 
              onClick={() => setCurrentPage(p => p + 1)}
            >
              Sonraki Sayfa <ChevronRight />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reader;
