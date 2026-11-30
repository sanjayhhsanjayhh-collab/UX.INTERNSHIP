import React, { createContext, useContext, useEffect, useState } from 'react';

export type TextScale = 'normal' | 'large' | 'xl';

interface AccessibilityContextType {
  isLowVisionMode: boolean;
  toggleLowVisionMode: () => void;
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  isHighContrast: boolean;
  toggleHighContrast: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLowVisionMode, setIsLowVisionMode] = useState<boolean>(() => {
    return localStorage.getItem('skillbridge_low_vision') === 'true';
  });

  const [textScale, setTextScale] = useState<TextScale>(() => {
    return (localStorage.getItem('skillbridge_text_scale') as TextScale) || 'normal';
  });

  const [isHighContrast, setIsHighContrast] = useState<boolean>(() => {
    return localStorage.getItem('skillbridge_high_contrast') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('skillbridge_low_vision', String(isLowVisionMode));
    if (isLowVisionMode) {
      document.documentElement.classList.add('low-vision-mode');
    } else {
      document.documentElement.classList.remove('low-vision-mode');
    }
  }, [isLowVisionMode]);

  useEffect(() => {
    localStorage.setItem('skillbridge_text_scale', textScale);
    document.documentElement.setAttribute('data-text-scale', textScale);
  }, [textScale]);

  useEffect(() => {
    localStorage.setItem('skillbridge_high_contrast', String(isHighContrast));
    if (isHighContrast) {
      document.documentElement.classList.add('high-contrast-mode');
    } else {
      document.documentElement.classList.remove('high-contrast-mode');
    }
  }, [isHighContrast]);

  const toggleLowVisionMode = () => {
    setIsLowVisionMode(prev => !prev);
    if (!isLowVisionMode) {
      setIsHighContrast(true);
      setTextScale('large');
    } else {
      setIsHighContrast(false);
      setTextScale('normal');
    }
  };

  const toggleHighContrast = () => {
    setIsHighContrast(prev => !prev);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        isLowVisionMode,
        toggleLowVisionMode,
        textScale,
        setTextScale,
        isHighContrast,
        toggleHighContrast,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};
