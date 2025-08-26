import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'officer' | 'sailor' | 'admin' | 'civilian';
  rank?: string;
  department?: string;
  serviceNumber?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  role: 'officer' | 'sailor' | 'admin' | 'civilian';
  rank?: string;
  department?: string;
  serviceNumber?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock user data for demonstration
  const mockUsers: User[] = [
    {
      id: '1',
      username: 'admiral.singh',
      email: 'admiral.singh@indiannavy.gov.in',
      role: 'admin',
      rank: 'Admiral',
      department: 'Naval Headquarters',
      serviceNumber: 'NH001'
    },
    {
      id: '2',
      username: 'captain.kumar',
      email: 'captain.kumar@indiannavy.gov.in',
      role: 'officer',
      rank: 'Captain',
      department: 'Western Naval Command',
      serviceNumber: 'WNC001'
    },
    {
      id: '3',
      username: 'sailor.verma',
      email: 'sailor.verma@indiannavy.gov.in',
      role: 'sailor',
      rank: 'Leading Seaman',
      department: 'Eastern Naval Command',
      serviceNumber: 'ENC001'
    }
  ];

  useEffect(() => {
    // Check for stored user data on app load
    const storedUser = localStorage.getItem('navy_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock authentication logic
    const foundUser = mockUsers.find(u => u.email === email);
    
    if (foundUser && password === 'password123') { // Mock password
      setUser(foundUser);
      localStorage.setItem('navy_user', JSON.stringify(foundUser));
      setLoading(false);
      return true;
    }
    
    setLoading(false);
    return false;
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    setLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock registration logic
    const newUser: User = {
      id: Date.now().toString(),
      username: userData.username,
      email: userData.email,
      role: userData.role,
      rank: userData.rank,
      department: userData.department,
      serviceNumber: userData.serviceNumber
    };
    
    // Check if email already exists
    const existingUser = mockUsers.find(u => u.email === userData.email);
    if (existingUser) {
      setLoading(false);
      return false;
    }
    
    mockUsers.push(newUser);
    setUser(newUser);
    localStorage.setItem('navy_user', JSON.stringify(newUser));
    setLoading(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('navy_user');
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 