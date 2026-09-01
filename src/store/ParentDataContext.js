import { createContext, useContext } from 'react';
import { useParentData } from '../hooks/useParentData';

const ParentDataContext = createContext();

export function ParentDataProvider({ children }) {
  const store = useParentData();
  return <ParentDataContext.Provider value={store}>{children}</ParentDataContext.Provider>;
}

export function useParentDataContext() {
  const context = useContext(ParentDataContext);
  if (!context) {
    throw new Error('useParentDataContext must be used dentro do ParentDataProvider');
  }
  return context;
}
