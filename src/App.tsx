import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider, useTranslation } from './contexts/LanguageContext';
import TaskView from './components/TaskView';
import { CheckCircle2, Globe, Inbox, Star, Calendar, Layout, Archive, User, LogOut, Circle, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase';

import Sidebar from './components/Sidebar';

function AppContent() {
  const { user, loading, loginWithGoogle, loginWithEmail, registerWithEmail, logout } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const [activeList, setActiveList] = useState('inbox');
  const [activeProject, setActiveProject] = useState<string | null>(null);
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const projectsQuery = user 
    ? query(collection(db, 'projects'), where('userId', '==', user.uid), orderBy('createdAt', 'asc'))
    : null;
  const [projectsValue] = useCollection(projectsQuery);
  const projects = projectsValue?.docs.map(doc => ({ id: doc.id, ...doc.data() })) || [];

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim() || !user) return;
    try {
      await addDoc(collection(db, 'projects'), {
        userId: user.uid,
        name: newProjectName,
        createdAt: serverTimestamp()
      });
      setNewProjectName('');
      setIsAddingProject(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, 'projects', id));
      if (activeProject === id) setActiveProject(null);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-blue-500"
        >
          <CheckCircle2 size={48} />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      try {
        if (isRegistering) {
          await registerWithEmail(email, password, name);
        } else {
          await loginWithEmail(email, password);
        }
      } catch (err: any) {
        setError(err.message);
      }
    };

    return (
      <div className="mesh-bg flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <div className="absolute top-6 right-6">
          <button 
            onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
            className="flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-slate-600 shadow-lg shadow-slate-200/50 backdrop-blur-md transition-all hover:bg-white"
          >
            <Globe size={16} className="text-blue-500" />
            {language === 'es' ? 'English' : 'Español'}
          </button>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card w-full max-w-md rounded-[2.5rem] p-10"
        >
          <div className="mb-10 flex flex-col items-center text-center">
            <motion.div 
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-2xl shadow-blue-500/40"
            >
              <CheckCircle2 size={44} strokeWidth={2.5} />
            </motion.div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">FlashList</h1>
            <p className="mt-3 text-lg font-medium text-slate-500">{t('tagline')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegistering && (
              <div className="space-y-1.5">
                <label className="ml-1 text-xs font-bold uppercase tracking-wider text-slate-400">{t('name')}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-5 py-4 text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  placeholder="John Doe"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-slate-400">{t('email')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-5 py-4 text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                placeholder="email@example.com"
              />
            </div>
            <div className="space-y-1.5">
              <label className="ml-1 text-xs font-bold uppercase tracking-wider text-slate-400">{t('password')}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-5 py-4 text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-500"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl bg-blue-600 py-5 text-lg font-bold text-white shadow-xl shadow-blue-500/30 transition-all hover:bg-blue-700 hover:shadow-blue-500/40 active:scale-[0.98]"
            >
              {isRegistering ? t('registerEmail') : t('signInEmail')}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4 text-slate-300">
            <div className="h-px flex-1 bg-slate-100"></div>
            <span className="text-xs font-black uppercase tracking-widest text-slate-400">OR</span>
            <div className="h-px flex-1 bg-slate-100"></div>
          </div>
          
          <button
            onClick={loginWithGoogle}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-slate-100 bg-white py-5 font-bold text-slate-700 transition-all hover:bg-slate-50 active:scale-[0.98]"
          >
            <img src="https://www.google.com/favicon.ico" alt="" className="h-5 w-5" />
            {t('signIn')}
          </button>

          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="mt-8 w-full text-center text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            {isRegistering ? t('haveAccount') : t('noAccount')}
          </button>
          
          <p className="mt-8 text-center text-xs font-medium leading-relaxed text-slate-400">
            {t('terms')}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white text-slate-900">
      <Sidebar 
        activeList={activeList}
        setActiveList={setActiveList}
        activeProject={activeProject}
        setActiveProject={setActiveProject}
        projects={projects}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        newProjectName={newProjectName}
        setNewProjectName={setNewProjectName}
        isAddingProject={isAddingProject}
        setIsAddingProject={setIsAddingProject}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <main className="relative flex-1 overflow-y-auto bg-white">
        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="absolute top-6 left-6 z-30 rounded-xl bg-white p-2 text-slate-400 shadow-lg ring-1 ring-slate-200 hover:text-slate-600 lg:hidden"
        >
          <Layout size={24} />
        </button>

        <AnimatePresence mode="wait">
          <TaskView 
            key={activeProject || activeList}
            listId={activeList} 
            projectId={activeProject} 
          />
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
