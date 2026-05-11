import React, { useState, useEffect } from 'react';
import { Upload, Book as BookIcon, Trash2, FileText } from 'lucide-react';
import { pdfService } from '../services/PDFService';
import { libraryService } from '../services/LibraryService';
import { authService } from '../services/AuthService';
import type { BookContent } from '../services/PDFService';
import styles from './Library.module.css';

interface LibraryProps {
  onBookSelect: (book: BookContent) => void;
}

const Library: React.FC<LibraryProps> = ({ onBookSelect }) => {
  const [books, setBooks] = useState<BookContent[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUserAndBooks = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      if (currentUser && currentUser.id) {
        const userBooks = await libraryService.getUserBooks(currentUser.id);
        setBooks(userBooks);
      }
      setLoading(false);
    };
    fetchUserAndBooks();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf' && user?.id) {
      setIsUploading(true);
      try {
        const content = await pdfService.extractText(file);
        const result = await libraryService.saveBook(user.id, content);
        if (result.success) {
          const updatedBooks = await libraryService.getUserBooks(user.id);
          setBooks(updatedBooks);
        } else {
          alert('Kaydetme hatası: ' + result.error);
        }
      } catch (error) {
        console.error('PDF yükleme hatası:', error);
        alert('PDF dosyası işlenirken bir hata oluştu.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const removeBook = async (bookId: string, title: string) => {
    if (user?.id) {
      const filePath = `${user.id}/${bookId}.pdf`;
      await libraryService.deleteBook(user.id, bookId, filePath);
      const updatedBooks = await libraryService.getUserBooks(user.id);
      setBooks(updatedBooks);
    }
  };

  if (loading) return <div className={styles.loader}>Kütüphane yükleniyor...</div>;

  return (
    <div className={styles.libraryContainer}>
      <div className={styles.header}>
        <h2>Kitaplığınız</h2>
        <label className={styles.uploadBtn}>
          <Upload size={20} />
          Kitap Yükle
          <input type="file" accept=".pdf" onChange={handleFileUpload} hidden />
        </label>
      </div>

      {isUploading && (
        <div className={styles.loader}>
          <p>Kitap buluta yükleniyor, lütfen bekleyin...</p>
        </div>
      )}

      {books.length === 0 ? (
        <div className={styles.emptyState}>
          <BookIcon size={64} />
          <p>Henüz kitap eklenmemiş. Okumaya başlamak için bir PDF yükleyin.</p>
        </div>
      ) : (
        <div className={styles.bookGrid}>
          {books.map((book, index) => (
            <div key={index} className={styles.bookCard} onClick={() => onBookSelect(book)}>
              <div className={styles.bookCover}>
                <FileText size={40} />
              </div>
              <div className={styles.bookInfo}>
                <h3>{book.title}</h3>
                <p>{book.pages.length} Sayfa</p>
              </div>
              <button 
                className={styles.deleteBtn} 
                onClick={(e) => {
                  e.stopPropagation();
                  removeBook(book.id, book.title);
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
