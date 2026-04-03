import React from 'react';
import { 
  Inbox, 
  Star, 
  Calendar, 
  Layout, 
  Archive, 
  Plus, 
  Trash2, 
  LogOut, 
  Globe,
  CheckCircle2,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from '../contexts/LanguageContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  activeList: string;
  setActiveList: (id: string) => void;
  activeProject: string | null;
  setActiveProject: (id: string | null) => void;
  projects: any[];
  onAddProject: (e: React.FormEvent) => void;
  onDeleteProject: (e: React.MouseEvent, id: string) => void;
  newProjectName: string;
  setNewProjectName: (name: string) => void;
  isAddingProject: boolean;
  setIsAddingProject: (val: boolean) => void;
}

export default function Sidebar({
  activeList,
  setActiveList,
  activeProject,
  setActiveProject,
  projects,
  onAddProject,
  onDeleteProject,
  newProjectName,
  setNewProjectName,
  isAddingProject,
  setIsAddingProject,
  isOpen,
  setIsOpen
}: SidebarProps & { isOpen: boolean; setIsOpen: (val: boolean) => void }) {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useTranslation();

  const navItems = [
    { id: 'inbox', icon: Inbox, label: t('inbox'), color: 'text-blue-500' },
    { id: 'today', icon: Star, label: t('today'), color: 'text-yellow-500' },
    { id: 'upcoming', icon: Calendar, label: t('upcoming'), color: 'text-red-500' },
    { id: 'anytime', icon: Layout, label: t('anytime'), color: 'text-green-500' },
    { id: 'someday', icon: Archive, label: t('someday'), color: 'text-purple-500' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-100 bg-white transition-transform duration-300 lg:static lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-1 flex-col overflow-y-auto p-6">
          <div className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                <CheckCircle2 size={24} strokeWidth={2.5} />
              </div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">FlashList</h1>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveList(item.id);
                setActiveProject(null);
                setIsOpen(false);
              }}
              className={cn(
                "group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200",
                activeList === item.id && !activeProject
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:bg-white/50 hover:text-slate-900"
              )}
            >
              <item.icon 
                size={20} 
                className={cn(
                  "transition-colors",
                  activeList === item.id && !activeProject ? item.color : "text-slate-400 group-hover:text-slate-600"
                )} 
              />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between px-4">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t('projects')}</h2>
            <button 
              onClick={() => setIsAddingProject(true)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-1">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => {
                  setActiveProject(project.id);
                  setActiveList('anytime');
                  setIsOpen(false);
                }}
                className={cn(
                  "group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-all duration-200",
                  activeProject === project.id
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-500 hover:bg-white/50 hover:text-slate-900"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span className="truncate">{project.name}</span>
                </div>
                <button
                  onClick={(e) => onDeleteProject(e, project.id)}
                  className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </button>
            ))}

            {isAddingProject && (
              <form onSubmit={onAddProject} className="px-2">
                <input
                  autoFocus
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onBlur={() => !newProjectName && setIsAddingProject(false)}
                  placeholder={t('newProject')}
                  className="w-full rounded-xl border-2 border-blue-100 bg-white px-4 py-2 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
                />
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="mt-auto border-t border-slate-100 p-6">
        <div className="mb-6 flex items-center gap-3 px-2">
          <img 
            src={user?.photoURL || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'} 
            alt="" 
            className="h-10 w-10 rounded-xl shadow-md"
          />
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-black text-slate-900">{user?.displayName || 'User'}</p>
            <p className="truncate text-[10px] font-bold text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button 
            onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-600 transition-colors hover:bg-white hover:text-slate-900"
          >
            <Globe size={18} className="text-blue-500" />
            {language === 'es' ? 'English' : 'Español'}
          </button>
          <button 
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-500 transition-colors hover:bg-red-50"
          >
            <LogOut size={18} />
            {t('logout')}
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
