import React, { createContext, useCallback, useState } from 'react';

export const CurrentHandbagContext = createContext({
  currentHandbag: null,
  setCurrentHandbag: () => {},
  clearCurrentHandbag: () => {},
});

export const CurrentHandbagProvider = ({ children }) => {
  const [currentHandbag, setCurrentHandbagState] = useState(null);

  const setCurrentHandbag = useCallback((handbag) => {
    setCurrentHandbagState(handbag || null);
  }, []);

  const clearCurrentHandbag = useCallback(() => {
    setCurrentHandbagState(null);
  }, []);

  return (
    <CurrentHandbagContext.Provider
      value={{
        currentHandbag,
        setCurrentHandbag,
        clearCurrentHandbag,
      }}
    >
      {children}
    </CurrentHandbagContext.Provider>
  );
};
