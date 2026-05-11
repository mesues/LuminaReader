import { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Library from './components/Library';
import Reader from './components/Reader';
import SpeedReader from './components/SpeedReader';
import { authService } from './services/AuthService';
import type { User } from './services/AuthService';
import type { BookContent } from './services/PDFService';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<BookContent | null>(null);
  const [speedReadText, setSpeedReadText] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handleLoginSuccess = async () => {
    setUser(await authService.getCurrentUser());
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setSelectedBook(null);
    setSpeedReadText(null);
  };

  if (loading) return null;

  return (
    <div className="app-wrapper">
      {!user ? (
        <Auth onLoginSuccess={handleLoginSuccess} />
      ) : (
        <div className="main-content">
          <header style={{ padding: '15px 20px', background: 'var(--bg-sidebar)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
            <h1 
              onClick={() => { setSelectedBook(null); setSpeedReadText(null); }} 
              style={{ fontSize: '1.4rem', color: 'var(--accent-color)', cursor: 'pointer' }}
            >
              LuminaReader
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <span style={{ fontSize: '0.9rem' }}>Hoş geldin, <b>{user.username}</b></span>
              <button onClick={handleLogout} style={{ padding: '6px 14px', background: 'transparent', color: 'var(--accent-color)', border: '1px solid var(--accent-color)', fontSize: '0.85rem' }}>Çıkış Yap</button>
            </div>
          </header>
          
          <main className={!selectedBook ? "container" : ""} style={{ marginTop: !selectedBook ? '30px' : '0' }}>
            {!selectedBook ? (
              <Library onBookSelect={(book) => setSelectedBook(book)} />
            ) : (
              <Reader 
                book={selectedBook} 
                onBack={() => setSelectedBook(null)} 
                onStartSpeedReading={(text) => setSpeedReadText(text)}
              />
            )}
          </main>

          {speedReadText && (
            <SpeedReader 
              text={speedReadText} 
              onClose={() => setSpeedReadText(null)} 
            />
          )}
        </div>
      )}
    </div>
  );
}

export default App;
