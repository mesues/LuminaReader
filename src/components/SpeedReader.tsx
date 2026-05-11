import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, SkipBack, Settings } from 'lucide-react';
import styles from './SpeedReader.module.css';
import type { TextLine } from '../services/PDFService';

interface SpeedReaderProps {
  pages: TextLine[][];
  startPageIndex: number;
  onPageChange: (index: number) => void;
  onClose: () => void;
}

const SpeedReader: React.FC<SpeedReaderProps> = ({ pages, startPageIndex, onPageChange, onClose }) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(startPageIndex);
  
  // Mevcut sayfadaki tüm kelimeleri ve hangilerinin başlık olduğunu belirle
  const getWordsWithMetadata = (pageLines: TextLine[]) => {
    const result: { word: string; isFromHeader: boolean }[] = [];
    pageLines.forEach(line => {
      const words = line.text.trim().split(/\s+/);
      words.forEach(word => {
        result.push({ word, isFromHeader: line.isHeader });
      });
    });
    return result;
  };

  const [words, setWords] = useState(getWordsWithMetadata(pages[currentPageIndex]));
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(300);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Sayfa değiştiğinde kelimeleri güncelle
  useEffect(() => {
    setWords(getWordsWithMetadata(pages[currentPageIndex]));
    setCurrentWordIndex(0);
    onPageChange(currentPageIndex);
  }, [currentPageIndex, pages, onPageChange]);

  // RSVP Motoru
  useEffect(() => {
    let interval: any;
    if (isPlaying && currentWordIndex < words.length) {
      const msPerWord = (60 / wpm) * 1000;
      
      interval = setInterval(() => {
        setCurrentWordIndex((prev) => {
          const nextIndex = prev + 1;
          
          // Sayfa bitti mi?
          if (nextIndex >= words.length) {
            if (currentPageIndex < pages.length - 1) {
              setCurrentPageIndex(p => p + 1);
              return 0; // Yeni sayfanın başı
            } else {
              setIsPlaying(false);
              return prev;
            }
          }

          // Başlık bitti mi? (Mevcut kelime başlık, sonraki değilse duraklat)
          if (words[prev].isFromHeader && !words[nextIndex].isFromHeader) {
            setIsPlaying(false);
          }

          return nextIndex;
        });
      }, msPerWord);
    }
    return () => clearInterval(interval);
  }, [isPlaying, wpm, words, currentWordIndex, currentPageIndex, pages.length]);

  const startWithCountdown = () => {
    if (currentWordIndex === words.length - 1 && currentPageIndex === pages.length - 1) {
      setCurrentPageIndex(0);
      setCurrentWordIndex(0);
    }
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          setIsPlaying(true);
          return null;
        }
        return prev ? prev - 1 : null;
      });
    }, 800);
  };

  const currentWordData = words[currentWordIndex] || { word: '', isFromHeader: false };
  
  const getOrp = (word: string) => {
    const length = word.length;
    let index = 0;
    if (length <= 1) index = 0;
    else if (length <= 5) index = 1;
    else if (length <= 9) index = 2;
    else index = 3;

    return {
      start: word.substring(0, index),
      focus: word.substring(index, index + 1),
      end: word.substring(index + 1)
    };
  };

  const orp = getOrp(currentWordData.word);

  return (
    <div className={styles.inlineReader}>
      <div className={styles.readerCard}>
        <div className={styles.readerContainer}>
          {countdown !== null ? (
            <div className={styles.countdown}>{countdown}</div>
          ) : (
            <div className={`${styles.wordDisplay} ${currentWordData.isFromHeader ? styles.headerWord : ''}`}>
              <span className={styles.orpStart}>{orp.start}</span>
              <span className={styles.orpFocus}>{orp.focus}</span>
              <span className={styles.orpEnd}>{orp.end}</span>
              <div className={styles.focusLineTop}></div>
              <div className={styles.focusLineBottom}></div>
            </div>
          )}
        </div>

        <div className={styles.progressContainer}>
          <div 
            className={styles.progressBar} 
            style={{ width: `${((currentWordIndex + 1) / words.length) * 100}%` }}
          ></div>
        </div>

        <div className={styles.controls}>
          <button onClick={() => setShowSettings(!showSettings)} className={styles.iconBtn}>
            <Settings size={20} />
          </button>

          <div className={styles.mainControls}>
            <button onClick={() => setCurrentWordIndex(prev => Math.max(0, prev - 10))} className={styles.iconBtn}>
              <SkipBack size={24} />
            </button>
            <button 
              onClick={() => isPlaying ? setIsPlaying(false) : startWithCountdown()} 
              className={styles.playBtn}
            >
              {isPlaying ? <Pause size={32} /> : <Play size={32} fill="currentColor" />}
            </button>
            <button onClick={() => { setCurrentWordIndex(0); setIsPlaying(false); }} className={styles.iconBtn}>
              <RotateCcw size={24} />
            </button>
          </div>

          <div className={styles.wpmControl}>
            <input 
              type="number" 
              value={wpm} 
              onChange={(e) => setWpm(Number(e.target.value))} 
              step="50"
            />
            <span>WPM</span>
          </div>
        </div>

        {showSettings && (
          <div className={styles.settingsPanel}>
            <input 
              type="range" 
              min="100" 
              max="1000" 
              step="50" 
              value={wpm} 
              onChange={(e) => setWpm(Number(e.target.value))} 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeedReader;
