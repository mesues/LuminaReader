import React, { useState } from 'react';
import { authService } from '../services/AuthService';
import styles from './Auth.module.css';
import { BookOpen, LogIn, UserPlus } from 'lucide-react';

interface AuthProps {
  onLoginSuccess: () => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const result = await authService.login(username, password);
      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.error || 'Giriş yapılamadı.');
      }
    } else {
      const result = await authService.register(username, password);
      if (result.success) {
        setIsLogin(true);
        setError('Kayıt başarılı! Lütfen giriş yapın.');
      } else {
        setError(result.error || 'Kayıt yapılamadı.');
      }
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <div className={styles.logoArea}>
          <BookOpen size={48} className={styles.icon} />
          <h1>LuminaReader</h1>
          <p>Kitapların ışığıyla buluşun.</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Kullanıcı Adı</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Şifre</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          {error && <p className={styles.error}>{error}</p>}
          
          <button type="submit" className={styles.submitBtn}>
            {isLogin ? <><LogIn size={18} /> Giriş Yap</> : <><UserPlus size={18} /> Kayıt Ol</>}
          </button>
        </form>

        <div className={styles.toggle}>
          <button onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Henüz hesabınız yok mu? Kayıt Ol' : 'Zaten hesabınız var mı? Giriş Yap'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
