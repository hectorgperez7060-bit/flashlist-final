import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'es' | 'en';

interface Translations {
  [key: string]: {
    es: string;
    en: string;
  };
}

const translations: Translations = {
  inbox: { es: 'Bandeja de entrada', en: 'Inbox' },
  today: { es: 'Hoy', en: 'Today' },
  upcoming: { es: 'Próximamente', en: 'Upcoming' },
  anytime: { es: 'Cualquier momento', en: 'Anytime' },
  someday: { es: 'Algún día', en: 'Someday' },
  projects: { es: 'Proyectos', en: 'Projects' },
  newTask: { es: 'Nueva tarea', en: 'New Task' },
  newProject: { es: 'Nuevo proyecto...', en: 'New Project...' },
  signIn: { es: 'Iniciar sesión con Google', en: 'Sign in with Google' },
  signInEmail: { es: 'Iniciar sesión con correo', en: 'Sign in with Email' },
  registerEmail: { es: 'Crear cuenta', en: 'Create Account' },
  email: { es: 'Correo electrónico', en: 'Email' },
  password: { es: 'Contraseña', en: 'Password' },
  name: { es: 'Nombre completo', en: 'Full Name' },
  noAccount: { es: '¿No tienes cuenta? Regístrate', en: "Don't have an account? Register" },
  haveAccount: { es: '¿Ya tienes cuenta? Inicia sesión', en: 'Already have an account? Sign in' },
  tagline: { es: 'Organiza tu vida con simplicidad.', en: 'Organize your life with simplicity.' },
  terms: { es: 'Al iniciar sesión, aceptas nuestros Términos de servicio y Política de privacidad.', en: 'By signing in, you agree to our Terms of Service and Privacy Policy.' },
  whatNeedsDone: { es: '¿Qué hay que hacer?', en: 'What needs to be done?' },
  addTask: { es: 'Añadir tarea', en: 'Add Task' },
  logout: { es: 'Cerrar sesión', en: 'Logout' },
  language: { es: 'Idioma', en: 'Language' },
  tasks: { es: 'tareas', en: 'tasks' },
  task: { es: 'tarea', en: 'task' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved as Language) || 'es';
  });

  useEffect(() => {
    localStorage.setItem('app_language', language);
  }, [language]);

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}
