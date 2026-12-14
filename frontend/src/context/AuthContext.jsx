import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const restoreRequest = useRef(null);

  const restoreSession = useCallback(() => {
    if (restoreRequest.current) return restoreRequest.current;

    const request = (async () => {
      const savedToken = window.localStorage.getItem('token');

      if (!savedToken) {
        setToken(null);
        setUser(null);
        setAuthError('');
        setLoading(false);
        return;
      }

      setToken(savedToken);
      setLoading(true);
      setAuthError('');

      try {
        const { data } = await api.get('/auth/me');
        setUser(data);
      } catch (error) {
        if (error.response?.status === 401) {
          window.localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        } else {
          setUser(null);
          setAuthError('Could not restore your session. Check your connection and try again.');
        }
      } finally {
        setLoading(false);
      }
    })();

    restoreRequest.current = request;
    return request.finally(() => {
      if (restoreRequest.current === request) {
        restoreRequest.current = null;
      }
    });
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const authenticate = async (endpoint, credentials) => {
    const { data } = await api.post(endpoint, credentials);

    if (!data.token || !data.user) {
      throw new Error('The server returned an incomplete authentication response.');
    }

    window.localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthError('');
    return data.user;
  };

  const register = (details) => authenticate('/auth/register', details);
  const login = (credentials) => authenticate('/auth/login', credentials);

  const logout = () => {
    window.localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setAuthError('');
  };

  const updateAllergies = async (allergies) => {
    const { data } = await api.put('/users/allergies', { allergies });
    setUser((currentUser) =>
      currentUser ? { ...currentUser, allergies: data.allergies } : currentUser
    );
    return data.allergies;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        register,
        login,
        logout,
        updateAllergies,
        refreshUser: restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}