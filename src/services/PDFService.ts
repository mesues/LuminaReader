import * as pdfjs from 'pdfjs-dist';

// Worker'ı Vite uyumlu şekilde yüklüyoruz
import pdfWorker from 'pdfjs-dist/build/pdf.worker?url';
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface TextLine {
  text: string;
  isHeader: boolean;
}

export interface BookContent {
  id: string; // Benzersiz kimlik
  title: string;
  pages: TextLine[][];
  pdfData: Uint8Array; // Görsel önizlemeler için orijinal veri
}

class PDFService {
  async extractText(file: File): Promise<BookContent> {
    const arrayBuffer = await file.arrayBuffer();
    const pdfData = new Uint8Array(arrayBuffer);
    const pdf = await pdfjs.getDocument({ data: pdfData }).promise;
    const pages: TextLine[][] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const lines: TextLine[] = [];
      let currentLineY: number | null = null;
      let currentLineText = '';
      let isBoldLine = false;

      for (const item of textContent.items as any[]) {
        const y = item.transform[5];
        const fontName = item.fontName.toLowerCase();
        const isBold = fontName.includes('bold') || fontName.includes('g_d0_f2') || fontName.includes('black');

        if (currentLineY === null || Math.abs(y - currentLineY) < 5) {
          currentLineText += (currentLineText ? ' ' : '') + item.str;
          if (isBold) isBoldLine = true;
          currentLineY = y;
        } else {
          if (currentLineText.trim()) {
            lines.push(this.processLine(currentLineText.trim(), isBoldLine));
          }
          currentLineText = item.str;
          isBoldLine = isBold;
          currentLineY = y;
        }
      }
      
      if (currentLineText.trim()) {
        lines.push(this.processLine(currentLineText.trim(), isBoldLine));
      }

      pages.push(lines);
    }

    return {
      id: crypto.randomUUID(),
      title: file.name.replace('.pdf', ''),
      pages: pages,
      pdfData: pdfData
    };
  }

  private processLine(text: string, isBold: boolean): TextLine {
    // Başlık kriterleri:
    // 1. Kalın (Bold) olması
    // 2. Noktalama işareti (. , ; : ! ?) ile bitmemesi
    // 3. Çok uzun olmaması (paragraf olamaz)
    const punctuation = ['.', ',', ';', ':', '!', '?'];
    const endsWithPunctuation = punctuation.some(p => text.endsWith(p));
    
    return {
      text,
      isHeader: isBold && !endsWithPunctuation && text.length < 120
    };
  }

  // PDF dokümanını bir kez yükleyip döndürür
  async getDocument(pdfData: Uint8Array) {
    return await pdfjs.getDocument({ data: pdfData }).promise;
  }

  // Mevcut bir PDF dokümanı nesnesi üzerinden sayfayı canvas'a render eder
  async renderPageToCanvas(pdfDoc: any, pageNum: number, canvas: HTMLCanvasElement, scale = 0.3) {
    try {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      const renderContext = {
        canvasContext: canvas.getContext('2d')!,
        viewport: viewport
      };
      
      await page.render(renderContext).promise;
    } catch (error) {
      console.error('Sayfa render hatası:', error);
    }
  }
}

export const pdfService = new PDFService();
