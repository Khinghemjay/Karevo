import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, storeSession, clearSession } from '../services/supabase';
import socketService from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        
        if (data.session) {
          setUser(data.session.user);
          storeSession(data.session.user, data.session.access_token);
        }
      } catch (err) {
        console.error('Session check error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setUser(session.user);
        storeSession(session.user, session.access_token);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        clearSession();
      }
    });

    // Connect socket service
    socketService.connect();

    return () => {
      subscription.unsubscribe();
      socketService.disconnect();
    };
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(error.message);
    }

    const userData = data.user;
    storeSession(userData, data.session.access_token);
    setUser(userData);
    
    socketService.join(userData.id, userData.role || 'patient');
    
    return userData;
  };

  const register = async (data) => {
    const { email, password, name, role } = data;
    
    const { data: signUpData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role: role || 'patient'
        }
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    const userData = signUpData.user;
    
    // Also save to karevo_users for consistency
    const storedUsers = localStorage.getItem('karevo_users');
    if (storedUsers) {
      const users = JSON.parse(storedUsers);
      // Check if user already exists
      if (!users.find(u => u.email === email)) {
        users.push({
          ...userData,
          password: password // Store password for local auth
        });
        localStorage.setItem('karevo_users', JSON.stringify(users));
      }
    }
    
    if (signUpData.session) {
      storeSession(userData, signUpData.session.access_token);
      setUser(userData);
      socketService.join(userData.id, role || 'patient');
    }
    
    return userData;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    clearSession();
    setUser(null);
    socketService.disconnect();
  };

  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    storeSession(updatedUser, localStorage.getItem('supabase_token'));
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      register, 
      logout, 
      updateUser,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      isDoctor: user?.role === 'doctor',
      isProvider: user?.role === 'provider',
      isPatient: user?.role === 'patient'
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
