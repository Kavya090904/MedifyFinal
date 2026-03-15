import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ requirePasswordUpdate?: boolean }>;
  register: (userData: any) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = 'http://localhost:5000/api';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    const rehydrate = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const mappedUser = {
            user_id: data.user.user_id,
            name: data.user.full_name,
            email: data.user.email,
            role: data.user.role,
            department: data.user.department,
            studentId: data.user.student_id,
            yearlyBalance: Number(data.user.yearly_balance),
            mobileNumber: data.user.mobile_number,
            assignedCounselorId: data.user.assigned_counsellor_id,
            mustChangePassword: data.user.must_change_password
          };
          setUser(mappedUser);
          localStorage.setItem('user', JSON.stringify(mappedUser));
        } else {
          logout();
        }
      } catch (error) {
        console.error('Rehydration error:', error);
        const cachedUser = localStorage.getItem('user');
        if (cachedUser) {
          setUser(JSON.parse(cachedUser));
        }
      } finally {
        setIsLoading(false);
      }
    };

    rehydrate();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Map backend snake_case to frontend camelCase
      const mappedUser = {
        user_id: data.user.user_id,
        name: data.user.full_name,
        email: data.user.email,
        role: data.user.role,
        department: data.user.department,
        studentId: data.user.student_id,
        yearlyBalance: Number(data.user.yearly_balance),
        mobileNumber: data.user.mobile_number,
        assignedCounselorId: data.user.assigned_counsellor_id,
        mustChangePassword: data.requirePasswordUpdate || data.user.must_change_password
      };

      setUser(mappedUser);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(mappedUser));

      return { requirePasswordUpdate: data.requirePasswordUpdate };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (newPassword: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ new_password: newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Password change failed');
      }

      // After successful password change, we might need to refresh the user object
      // if it changed on the backend, or just update the local state
      if (user) {
        const updatedUser = { ...user, mustChangePassword: false };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: any) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: userData.fullName,
          email: userData.email,
          password: userData.password,
          role: userData.role || 'student',
          department: userData.department,
          student_id: userData.studentId || userData.id,
          mobile_number: userData.mobileNumber,
          counselor_name: userData.counselorName
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Don't auto-login after register, user should go to login page
      // setUser(data.user);
      // localStorage.setItem('token', data.token);
      // localStorage.setItem('user', JSON.stringify(data.user));
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        changePassword,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
