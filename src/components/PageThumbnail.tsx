import React, { useEffect, useRef } from 'react';
import { pdfService } from '../services/PDFService';
import styles from './PageThumbnail.module.css';

interface PageThumbnailProps {
  pdfDoc: any; // PDF document object
  pageNum: number;
  isActive: boolean;
  onClick: () => void;
}

const PageThumbnail: React.FC<PageThumbnailProps> = ({ pdfDoc, pageNum, isActive, onClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current && pdfDoc) {
      pdfService.renderPageToCanvas(pdfDoc, pageNum, canvasRef.current, 0.2);
    }
  }, [pdfDoc, pageNum]);

  return (
    <button 
      className={`${styles.thumbnailBtn} ${isActive ? styles.active : ''}`}
      onClick={onClick}
    >
      <div className={styles.canvasContainer}>
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>
      <span className={styles.pageNum}>{pageNum}</span>
    </button>
  );
};

export default PageThumbnail;
