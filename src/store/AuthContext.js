import { createContext, useContext, useMemo, useState } from 'react';
import md5 from 'crypto-js/md5';
import { loginResponsible, resolveSchoolByCode } from '../services/supabaseApi';

const AuthContext = createContext();

const initialState = { isAuthenticated: false, user: null, sessionToken: null, bootstrap: null, credentials: null };

export function AuthProvider({ children }) {
  const [state, setState] = useState(initialState);

  const login = async ({ login: username, password, schoolCode }) => {
    if (!username || !password || !schoolCode) {
      throw new Error('Preencha o codigo da escola, usuario e senha.');
    }

    const school = await resolveSchoolByCode(schoolCode);
    const schoolId = school?.id;
    const schoolName = school?.nome;
    const result = await loginResponsible({ schoolId, login: username, password });
    const user = result?.user ?? result;
    const resolvedUser = schoolName && !user?.schoolName ? { ...user, schoolName } : user;
    const hasBootstrap =
      result &&
      (Object.prototype.hasOwnProperty.call(result, 'children') ||
        Object.prototype.hasOwnProperty.call(result, 'timeline') ||
        Object.prototype.hasOwnProperty.call(result, 'courses'));
    const bootstrap = hasBootstrap
      ? { children: result.children ?? [], timeline: result.timeline ?? [], courses: result.courses ?? [] }
      : null;
    const credentials = result?.credentials ?? {
      schoolId,
      login: username.trim(),
      passwordHash: md5(password ?? '').toString(),
    };

    setState({
      isAuthenticated: true,
      user: resolvedUser,
      sessionToken: resolvedUser?.sessionToken,
      bootstrap,
      credentials,
    });
    return true;
  };

  const logout = () => setState(initialState);

  const updateUser = (updates) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, ...updates },
    }));
  };

  const updatePassword = (newPassword) => {
    if (!newPassword) return;
    setState((prev) => ({
      ...prev,
      credentials: prev.credentials
        ? { ...prev.credentials, passwordHash: md5(newPassword ?? '').toString() }
        : prev.credentials,
    }));
  };

  const value = useMemo(() => ({ ...state, login, logout, updateUser, updatePassword }), [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
