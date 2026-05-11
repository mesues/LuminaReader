import { supabase } from './supabaseClient';

export interface User {
  id?: string;
  username: string;
  email?: string;
}

class AuthService {
  async register(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    // Supabase email tabanlı çalıştığı için basitlik adına username'i email gibi kullanabiliriz
    // veya kullanıcıdan email de isteyebiliriz. Şimdilik username@lumina.com simülasyonu yapalım.
    const email = `${username}@luminareader.com`;
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username }
      }
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  async login(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    const email = `${username}@luminareader.com`;
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  async logout() {
    await supabase.auth.signOut();
  }

  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    
    return {
      id: user.id,
      username: user.user_metadata.username || user.email?.split('@')[0],
      email: user.email
    };
  }
}

export const authService = new AuthService();
