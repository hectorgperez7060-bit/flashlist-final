import React, { useState } from 'react';
import { collection, query, where, orderBy, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from '../contexts/LanguageContext';
import { useCollection } from 'react-firebase-hooks/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, CheckCircle2, Circle, MoreVertical, Trash2, Calendar, Layout, Inbox, Star, Archive } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface TaskViewProps {
  listId: string;
  projectId: string | null;
  key?: string | null;
}

export default function TaskView({ listId, projectId }: TaskViewProps) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);

  const tasksQuery = user 
    ? query(
        collection(db, 'tasks'),
        where('userId', '==', user.uid),
        projectId ? where('projectId', '==', projectId) : where('list', '==', listId),
        orderBy('createdAt', 'desc')
      )
    : null;

  const [tasksValue, loading] = useCollection(tasksQuery);
  const tasks = tasksValue?.docs.map(doc => ({ id: doc.id, ...doc.data() })) || [];

  const handleAddTask = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!newTaskTitle.trim() || !user) return;

    try {
      const defaultDate = listId === 'today' ? format(new Date(), 'yyyy-MM-dd') : null;
      
      const taskData: any = {
        userId: user.uid,
        title: newTaskTitle.trim(),
        completed: false,
        list: projectId ? 'anytime' : listId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      if (projectId) {
        taskData.projectId = projectId;
      }

      const finalDate = newTaskDate || defaultDate;
      if (finalDate) {
        taskData.dueDate = finalDate;
      }

      if (newTaskTime) {
        taskData.dueTime = newTaskTime;
      }

      await addDoc(collection(db, 'tasks'), taskData);
      
      setNewTaskTitle('');
      setNewTaskDate('');
      setNewTaskTime('');
      setIsAddingTask(false);
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const toggleTask = async (taskId: string, completed: boolean) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), {
        completed: !completed,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  return (
    <div className="min-h-full">
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="mx-auto max-w-3xl px-6 py-10 lg:px-12 lg:py-20"
      >
        <header className="mb-12 flex flex-col items-center pt-16 text-center lg:pt-0">
          <motion.div 
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/30"
          >
            <CheckCircle2 size={36} strokeWidth={2.5} />
          </motion.div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">FlashList</h1>
          <p className="mt-1 text-sm font-bold uppercase tracking-widest text-slate-400">
            {tasks.length} {tasks.length === 1 ? t('task') : t('tasks')}
          </p>
        </header>

        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {tasks.map((task: any) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="task-card group flex items-center gap-5"
              >
                <button 
                  onClick={() => toggleTask(task.id, task.completed)}
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300",
                    task.completed 
                      ? "border-blue-500 bg-blue-500 text-white shadow-lg shadow-blue-500/30" 
                      : "border-slate-200 hover:border-blue-500 hover:bg-blue-50"
                  )}
                >
                  {task.completed && <CheckCircle2 size={16} strokeWidth={3} />}
                </button>
                
                <div className="flex-1 overflow-hidden">
                  <p className={cn(
                    "truncate text-lg font-bold transition-all duration-300",
                    task.completed ? "text-slate-300 line-through" : "text-slate-800"
                  )}>
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-3">
                    {task.dueDate && (
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                        <Calendar size={14} />
                        {task.dueDate}
                      </span>
                    )}
                    {task.dueTime && (
                      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                        <Layout size={14} />
                        {task.dueTime}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <button 
                    onClick={() => deleteTask(task.id)}
                    className="rounded-xl p-2 text-slate-300 transition-colors hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isAddingTask && (
            <motion.form 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card rounded-[2rem] p-6 shadow-2xl shadow-blue-500/10"
            >
              <input
                autoFocus
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder={t('whatNeedsDone')}
                className="w-full bg-transparent text-xl font-bold text-slate-900 outline-none placeholder:text-slate-300"
              />
              
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Fecha</label>
                  <input 
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-100 bg-slate-50/50 px-4 py-2.5 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="ml-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Hora</label>
                  <input 
                    type="time"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-100 bg-slate-50/50 px-4 py-2.5 text-sm font-bold text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="rounded-xl px-6 py-3 text-sm font-bold text-slate-400 transition-colors hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  onClick={handleAddTask}
                  className="rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition-all hover:bg-blue-700 hover:scale-105 active:scale-95"
                >
                  {t('addTask')}
                </button>
              </div>
            </motion.form>
          )}
        </div>
        
        {loading && (
          <div className="mt-12 flex justify-center text-slate-300">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <Layout size={32} strokeWidth={1.5} />
            </motion.div>
          </div>
        )}
      </motion.div>

      {/* Floating Action Button */}
      {!isAddingTask && (
        <button 
          onClick={() => setIsAddingTask(true)}
          className="fab-button"
          title={t('newTask')}
        >
          <Plus size={32} strokeWidth={3} />
        </button>
      )}
    </div>
  );
}
