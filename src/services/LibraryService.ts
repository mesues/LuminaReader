import { supabase } from './supabaseClient';
import type { BookContent } from './PDFService';

class LibraryService {
  async saveBook(userId: string, book: BookContent): Promise<{ success: boolean; error?: string }> {
    // 1. PDF verisini Uint8Array'den JSON'a uygun hale getir (Base64 veya Array)
    // Ancak daha iyisi PDF dosyasını Supabase Storage'a yüklemektir.
    // Şimdilik basitlik için JSON içinde metadata tutalım, dosyayı Storage'a atalım.
    
    const fileName = `${userId}/${book.id}.pdf`;
    
    // PDF dosyasını Storage'a yükle
    const { error: uploadError } = await supabase.storage
      .from('books')
      .upload(fileName, book.pdfData, {
        contentType: 'application/pdf',
        upsert: true
      });

    if (uploadError) return { success: false, error: uploadError.message };

    // 2. Kitap metinlerini ve metadata'yı veritabanına kaydet
    const { error: dbError } = await supabase
      .from('books')
      .upsert({
        id: book.id,
        user_id: userId,
        title: book.title,
        pages: book.pages, // JSONB olarak saklanır
        file_path: fileName
      });

    if (dbError) return { success: false, error: dbError.message };

    return { success: true };
  }

  async getUserBooks(userId: string): Promise<BookContent[]> {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('user_id', userId);

    if (error || !data) return [];

    const books: BookContent[] = [];

    for (const item of data) {
      // PDF verisini Storage'dan geri al
      const { data: fileData, error: downloadError } = await supabase.storage
        .from('books')
        .download(item.file_path);

      if (!downloadError && fileData) {
        const arrayBuffer = await fileData.arrayBuffer();
        books.push({
          id: item.id,
          title: item.title,
          pages: item.pages,
          pdfData: new Uint8Array(arrayBuffer)
        });
      }
    }

    return books;
  }

  async deleteBook(userId: string, bookId: string, filePath: string): Promise<void> {
    await supabase.from('books').delete().eq('id', bookId).eq('user_id', userId);
    await supabase.storage.from('books').remove([filePath]);
  }
}

export const libraryService = new LibraryService();
