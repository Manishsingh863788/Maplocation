import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    if (token) {
      try {
        const res = await api.get('/auth/profile');
        setUser(res.data.user);
      } catch (err) {
        console.error('Session verification failed, logging out:', err.message);
        logout();
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });

      if (res.data.twoFactorRequired) {
        return {
          success: false,
          twoFactorRequired: true,
          tempToken: res.data.tempToken,
          email: res.data.email,
          message: res.data.message
        };
      }

      const { token: userToken, user: userData } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || err.message || 'Invalid email or password.'
      };
    }
  };

  const verify2FALogin = async (tempToken, code) => {
    try {
      const res = await api.post('/auth/verify-2fa-login', { tempToken, code });
      const { token: userToken, user: userData } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || err.message || 'Invalid Google Authenticator code.'
      };
    }
  };

  const register = async (name, email, password, role, phoneNumber) => {
    try {
      const res = await api.post('/auth/register', { name, email, password, role, phoneNumber });
      const { token: userToken, user: userData } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || err.message || 'Error registering account.'
      };
    }
  };

  const googleLogin = async (googlePayload) => {
    try {
      const res = await api.post('/auth/google', googlePayload);
      if (res.data.twoFactorRequired) {
        return {
          success: false,
          twoFactorRequired: true,
          tempToken: res.data.tempToken,
          email: res.data.email,
          message: res.data.message
        };
      }
      const { token: userToken, user: userData } = res.data;
      localStorage.setItem('token', userToken);
      setToken(userToken);
      setUser(userData);
      return { success: true, user: userData };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || err.message || 'Google Auth login failed.'
      };
    }
  };

  const setup2FA = async () => {
    try {
      const res = await api.post('/auth/2fa/setup');
      return { success: true, data: res.data };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Error initializing 2FA.'
      };
    }
  };

  const verify2FASetup = async (secret, code) => {
    try {
      const res = await api.post('/auth/2fa/verify-setup', { secret, code });
      setUser(res.data.user);
      return { success: true, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Verification failed.'
      };
    }
  };

  const disable2FA = async () => {
    try {
      const res = await api.post('/auth/2fa/disable');
      setUser(res.data.user);
      return { success: true, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Error disabling 2FA.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      verify2FALogin,
      register,
      googleLogin,
      setup2FA,
      verify2FASetup,
      disable2FA,
      logout,
      refreshUser: fetchUser,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
