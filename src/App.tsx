import React, { useState, useEffect, useMemo } from 'react';
import { 
  Timer, 
  BarChart3, 
  BookOpen, 
  Settings, 
  Flame, 
  Coins, 
  Play, 
  Pause, 
  Square,
  ChevronRight,
  Plus,
  Zap,
  LayoutDashboard,
  Bell,
  Search,
  Maximize2,
  Minimize2,
  Trophy,
  RotateCcw,
  Trash2,
  Save,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';

// --- Types ---
interface Subject {
  id: string;
  title: string;
  minutes: number;
  color: string;
  icon?: string;
}

interface Session {
  id: string;
  subject: string;
  duration: number;
  date: string;
  coins: number;
}

interface Task {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  completed: boolean;
  dueDate: string;
}

interface Stats {
  todayMinutes: number;
  targetMinutes: number;
  streak: number;
  coins: number;
  level: number;
  subjects: Subject[];
  recentSessions: Session[];
  analytics: { day: string; minutes: number }[];
  tasks: Task[];
  last7Days: { date: string; studied: boolean }[];
}

// --- Components ---

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
}

const SidebarItem = ({ icon: Icon, label, active, onClick }: SidebarItemProps) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-4 w-full p-4 rounded-2xl transition-all duration-300 group ${
      active 
        ? 'bg-violet-600/10 text-violet-400 border border-violet-500/20' 
        : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
    }`}
  >
    <Icon size={20} className={active ? 'timer-glow' : 'group-hover:scale-110 transition-transform'} />
    <span className="text-sm font-medium tracking-tight">{label}</span>
    {active && (
      <motion.div 
        layoutId="active-pill"
        className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
      />
    )}
  </button>
);

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
  subValue?: string;
  trend?: number;
}

const StatCard = ({ label, value, icon: Icon, subValue, trend }: StatCardProps) => (
  <div className="glass p-6 glass-hover group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 rounded-xl bg-white/5 group-hover:bg-violet-500/10 transition-colors">
        <Icon size={18} className="text-zinc-400 group-hover:text-violet-400 transition-colors" />
      </div>
      {trend && (
        <span className={`text-[10px] font-mono px-2 py-1 rounded-full ${
          trend > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
        }`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <div className="space-y-1">
      <p className="mono-label">{label}</p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-3xl font-bold tracking-tight text-zinc-100">{value}</h3>
        {subValue && <span className="text-xs text-zinc-500 font-medium">{subValue}</span>}
      </div>
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showAchievement, setShowAchievement] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#8B5CF6');
  const [isSaving, setIsSaving] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', subject: '', chapter: '', priority: 'Medium' });
  const [selectedDate, setSelectedDate] = useState('Today');

  useEffect(() => {
    // Fetch initial data from server
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
        // Fallback for demo if server fails
        setStats({
          todayMinutes: 145,
          targetMinutes: 180,
          streak: 5,
          coins: 1250,
          level: 4,
          subjects: [
            { id: "1", title: "Quantum Physics", minutes: 45, color: "#8B5CF6" },
            { id: "2", title: "Advanced Calculus", minutes: 60, color: "#F59E0B" },
            { id: "3", title: "Organic Chemistry", minutes: 40, color: "#10B981" },
          ],
          recentSessions: [],
          analytics: [
            { day: 'Mon', minutes: 120 },
            { day: 'Tue', minutes: 190 },
            { day: 'Wed', minutes: 150 },
            { day: 'Thu', minutes: 210 },
            { day: 'Fri', minutes: 145 },
            { day: 'Sat', minutes: 0 },
            { day: 'Sun', minutes: 0 },
          ],
          tasks: [
            { id: '1', title: 'Review Schrödinger Equation', subject: 'Quantum Physics', chapter: 'Wave Mechanics', completed: false, dueDate: 'Today, 2:00 PM' },
            { id: '2', title: 'Solve Integration Problems', subject: 'Advanced Calculus', chapter: 'Triple Integrals', completed: true, dueDate: 'Today, 4:30 PM' },
            { id: '3', title: 'Memorize Functional Groups', subject: 'Organic Chemistry', chapter: 'Hydrocarbons', completed: false, dueDate: 'Tomorrow, 10:00 AM' },
          ],
          last7Days: [
            { date: 'S', studied: true },
            { date: 'M', studied: true },
            { date: 'T', studied: true },
            { date: 'W', studied: true },
            { date: 'T', studied: true },
            { date: 'F', studied: true },
            { date: 'S', studied: false },
          ]
        });
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive]);

  const formatTime = (s: number) => {
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const finishSession = async () => {
    setTimerActive(false);
    const sessionDuration = Math.floor(seconds / 60);
    
    if (seconds >= 60) { // Reward only if session is at least 1 minute
      setShowAchievement(true);
      setTimeout(() => setShowAchievement(false), 5000);
      
      if (stats && selectedSubject) {
        const coinReward = Math.max(10, sessionDuration * 2);
        const newSession: Session = {
          id: Date.now().toString(),
          subject: selectedSubject.title,
          duration: sessionDuration,
          date: new Date().toISOString(),
          coins: coinReward
        };
        
        // Optimistic UI update
        setStats({
          ...stats,
          todayMinutes: (stats.todayMinutes || 0) + newSession.duration,
          coins: (stats.coins || 0) + newSession.coins,
          recentSessions: [newSession, ...(stats.recentSessions || [])].slice(0, 5),
          subjects: (stats.subjects || []).map(s => 
            s.id === selectedSubject.id 
              ? { ...s, minutes: s.minutes + newSession.duration } 
              : s
          )
        });

        // Save to server
        try {
          await fetch('/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newSession)
          });
        } catch (error) {
          console.error('Failed to save session:', error);
        }
      }
    }
    setSeconds(0);
  };

  const resetTimer = () => {
    setTimerActive(false);
    setSeconds(0);
  };

  const progressPercentage = useMemo(() => {
    if (!stats || stats.targetMinutes === 0) return 0;
    return Math.min(100, (stats.todayMinutes / stats.targetMinutes) * 100);
  }, [stats]);

  const addSubject = async () => {
    if (!newSubjectName.trim()) return;
    setIsSaving(true);
    try {
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newSubjectName, color: newSubjectColor })
      });
      if (response.ok) {
        const newSub = await response.json();
        setStats(prev => prev ? { ...prev, subjects: [...prev.subjects, newSub] } : null);
        setNewSubjectName('');
      }
    } catch (error) {
      console.error('Failed to add subject:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const updateGoal = async (newGoal: number) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetMinutes: newGoal })
      });
      if (response.ok) {
        const updatedStats = await response.json();
        setStats(updatedStats);
      }
    } catch (error) {
      console.error('Failed to update goal:', error);
    }
  };

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getGoalColor = (percentage: number) => {
    if (percentage < 40) return 'bg-rose-500';
    if (percentage < 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getSmartSuggestion = () => {
    if (progressPercentage < 20) return "Ready to start? A short 25-min session can get the momentum going! 🚀";
    if (progressPercentage < 50) return "You're doing great! Try focusing on your most challenging subject now. 🧠";
    if (progressPercentage < 80) return "Almost there! You've got this. Keep that streak alive! 🔥";
    return "Goal achieved! Consider a light review or take a well-deserved break. 🌟";
  };

  const toggleTask = async (taskId: string) => {
    if (!stats) return;
    const updatedTasks = (stats.tasks || []).map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setStats({ ...stats, tasks: updatedTasks });
  };

  const deleteTask = (taskId: string) => {
    if (!stats) return;
    setStats({ ...stats, tasks: (stats.tasks || []).filter(t => t.id !== taskId) });
  };

  const addTask = () => {
    if (!stats || !taskForm.title) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: taskForm.title,
      subject: taskForm.subject || stats.subjects?.[0]?.title || 'General',
      chapter: taskForm.chapter || 'Chapter 1',
      completed: false,
      dueDate: selectedDate === 'Today' ? 'Today, 6:00 PM' : 'Tomorrow, 10:00 AM'
    };
    setStats({ ...stats, tasks: [newTask, ...(stats.tasks || [])] });
    setIsAddTaskOpen(false);
    setTaskForm({ title: '', subject: '', chapter: '', priority: 'Medium' });
  };

  const completedTasksCount = useMemo(() => {
    return stats?.tasks?.filter(t => t.completed).length || 0;
  }, [stats?.tasks]);

  const totalTasksCount = stats?.tasks?.length || 0;
  const taskProgress = totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;

  if (!stats) return (
    <div className="h-screen flex items-center justify-center bg-[#0A0A0B]">
      <motion.div 
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-zinc-500 font-mono text-xs tracking-[0.3em]"
      >
        INITIALIZING_SYSTEM...
      </motion.div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0A0A0B] text-zinc-100 relative selection:bg-violet-500/30 overflow-hidden">
      <div className="bg-glow" />

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Achievement Toast */}
      <AnimatePresence>
        {showAchievement && (
          <motion.div 
            initial={{ y: 100, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.9 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 glass p-4 pr-8 flex items-center gap-4 shadow-2xl border-violet-500/30"
          >
            <div className="w-12 h-12 rounded-full bg-violet-500 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.5)]">
              <Trophy size={20} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-bold text-violet-400 uppercase tracking-wider">Achievement Unlocked</p>
              <p className="text-sm text-zinc-300">Focus Session Completed Successfully</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {(!isFocusMode || isSidebarOpen) && (
          <motion.aside 
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed lg:relative w-72 h-full p-8 flex flex-col gap-8 z-50 bg-[#0A0A0B] lg:bg-transparent border-r border-white/5 lg:border-none ${isSidebarOpen ? 'flex' : 'hidden lg:flex'}`}
          >
            <div className="flex items-center justify-between lg:justify-start gap-3 px-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)]">
                  <Zap size={20} className="text-white" fill="white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">StudyPro</h1>
                  <p className="text-[10px] text-zinc-500 font-mono">ELITE_EDITION</p>
                </div>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-2 text-zinc-500 hover:text-white"
              >
                <Minimize2 size={20} />
              </button>
            </div>

            <div className="space-y-2">
              <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} />
              <SidebarItem icon={Zap} label="Tasks" active={activeTab === 'tasks'} onClick={() => { setActiveTab('tasks'); setIsSidebarOpen(false); }} />
              <SidebarItem icon={Timer} label="Focus Timer" active={activeTab === 'timer'} onClick={() => { setActiveTab('timer'); setIsSidebarOpen(false); }} />
              <SidebarItem icon={BarChart3} label="Analytics" active={activeTab === 'analytics'} onClick={() => { setActiveTab('analytics'); setIsSidebarOpen(false); }} />
              <SidebarItem icon={BookOpen} label="Subjects" active={activeTab === 'subjects'} onClick={() => { setActiveTab('subjects'); setIsSidebarOpen(false); }} />
            </div>

            <div className="mt-auto space-y-4">
              <div className="glass p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] mono-label">Daily Goal</span>
                  <span className="text-[10px] font-mono text-violet-400">{Math.round(progressPercentage)}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    className="h-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                  />
                </div>
              </div>
              <SidebarItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 lg:h-24 px-6 lg:px-12 flex items-center justify-between z-10">
          <div className="flex items-center gap-4 lg:gap-6">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 text-zinc-400"
            >
              <LayoutDashboard size={20} />
            </button>
            {isFocusMode && (
              <button 
                onClick={() => setIsFocusMode(false)}
                className="p-2 lg:p-3 rounded-xl lg:rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-zinc-400"
              >
                <Minimize2 size={20} />
              </button>
            )}
            <div className="relative group hidden sm:block">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-400 transition-colors" />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="bg-white/5 border border-white/5 rounded-2xl py-2 lg:py-3 pl-12 pr-6 text-sm w-48 lg:w-64 focus:outline-none focus:border-violet-500/30 focus:bg-white/10 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 lg:gap-8">
            <div className="flex gap-4 lg:gap-6">
              <div className="flex flex-col items-end">
                <span className="text-[10px] mono-label">Streak</span>
                <div className="flex items-center gap-1 lg:gap-2 text-orange-500">
                  <Flame size={14} lg:size={16} fill="currentColor" />
                  <span className="text-xs lg:text-sm font-bold">{stats?.streak || 0}d</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] mono-label">Balance</span>
                <div className="flex items-center gap-1 lg:gap-2 text-yellow-500">
                  <Coins size={14} lg:size={16} fill="currentColor" />
                  <span className="text-xs lg:text-sm font-bold">{stats?.coins || 0}</span>
                </div>
              </div>
            </div>
            
            <div className="h-8 lg:h-10 w-[1px] bg-white/10 hidden xs:block" />
            
            <div className="flex items-center gap-2 lg:gap-4">
              <button className="p-2 lg:p-3 rounded-xl lg:rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-zinc-400 relative hidden xs:block">
                <Bell size={20} />
                <span className="absolute top-2.5 lg:top-3 right-2.5 lg:right-3 w-2 h-2 bg-violet-500 rounded-full border-2 border-[#0A0A0B]" />
              </button>
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-[1px]">
                <div className="w-full h-full rounded-[11px] lg:rounded-[15px] bg-[#0A0A0B] flex items-center justify-center overflow-hidden">
                  <img src="https://picsum.photos/seed/user/100/100" alt="Avatar" className="w-full h-full object-cover opacity-80" />
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 lg:px-12 pb-12 custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* 1. GREETING HEADER */}
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-bold tracking-tight mb-1">
                      {getGreeting()}, <span className="text-violet-400 italic font-normal">Alex</span> 👋
                    </h2>
                    <div className="flex items-center gap-2 text-zinc-500 text-sm">
                      <Flame size={16} className="text-orange-500" fill="currentColor" />
                      <span className="font-bold text-orange-500">{stats?.streak || 0} Day Streak</span>
                      <span className="mx-1">•</span>
                      <span>Keep up the great work!</span>
                    </div>
                  </div>
                  <div className="hidden sm:flex gap-2">
                    {stats?.last7Days?.map((day, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <div className={`w-3 h-3 rounded-full ${day.studied ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-white/10'}`} />
                        <span className="text-[8px] font-mono text-zinc-600 uppercase">{day.date}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. DAILY GOAL CARD (MAIN HERO SECTION) */}
                <div className="glass p-8 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 blur-[80px] -mr-32 -mt-32 group-hover:bg-violet-500/20 transition-colors" />
                  <div className="relative z-10">
                    <div className="flex justify-between items-end mb-6">
                      <div>
                        <p className="mono-label text-violet-400 mb-1">Today's Goal</p>
                        <h3 className="text-4xl font-bold tracking-tight">
                          {Math.floor((stats?.todayMinutes || 0) / 60)}h {(stats?.todayMinutes || 0) % 60}m 
                          <span className="text-zinc-500 text-xl font-normal ml-2">/ {Math.floor((stats?.targetMinutes || 0) / 60)}h</span>
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className={`text-2xl font-bold ${progressPercentage >= 80 ? 'text-emerald-400' : progressPercentage >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                          {Math.round(progressPercentage)}%
                        </span>
                        <p className="text-[10px] mono-label">Completed</p>
                      </div>
                    </div>
                    
                    <div className="h-4 bg-white/5 rounded-full overflow-hidden mb-4">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercentage}%` }}
                        className={`h-full transition-colors duration-500 ${getGoalColor(progressPercentage)} shadow-[0_0_15px_rgba(0,0,0,0.3)]`}
                      />
                    </div>
                    
                    <div className="flex justify-between text-[10px] mono-label text-zinc-500">
                      <span>0H</span>
                      <span>{Math.floor((stats?.targetMinutes || 0) / 60)}H</span>
                    </div>
                  </div>
                </div>

                {/* 3. QUICK ACTION BUTTONS */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button 
                    onClick={() => setActiveTab('timer')}
                    className="glass p-6 flex flex-col items-center gap-3 glass-hover border-violet-500/20 bg-violet-500/5 group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform">
                      <Play size={24} className="text-white" fill="white" />
                    </div>
                    <span className="font-bold text-sm">Start Focus</span>
                  </button>
                  <button 
                    onClick={() => { setActiveTab('tasks'); setIsAddTaskOpen(true); }}
                    className="glass p-6 flex flex-col items-center gap-3 glass-hover group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-amber-500/20 group-hover:text-amber-400 transition-all">
                      <Plus size={24} />
                    </div>
                    <span className="font-bold text-sm">Add Task</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('subjects')}
                    className="glass p-6 flex flex-col items-center gap-3 glass-hover group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-all">
                      <BookOpen size={24} />
                    </div>
                    <span className="font-bold text-sm">View Subjects</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* 4. TODAY'S TASKS (LIMITED VIEW) */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold">Today's Tasks</h3>
                      <button 
                        onClick={() => setActiveTab('tasks')}
                        className="text-xs font-mono text-violet-400 hover:underline"
                      >
                        VIEW_ALL
                      </button>
                    </div>
                    <div className="space-y-3">
                      {stats?.tasks?.slice(0, 3).map(task => (
                        <div key={task.id} className="glass p-4 flex items-center gap-4 group">
                          <button 
                            onClick={() => toggleTask(task.id)}
                            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                              task.completed 
                                ? 'bg-emerald-500 border-emerald-500 text-white' 
                                : 'border-white/10 hover:border-violet-500/50'
                            }`}
                          >
                            {task.completed && <Zap size={12} fill="currentColor" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <h4 className={`text-sm font-bold truncate ${task.completed ? 'text-zinc-500 line-through' : ''}`}>
                              {task.title}
                            </h4>
                            <p className="text-[10px] text-zinc-500 truncate uppercase tracking-wider">
                              {task.subject} • {task.chapter}
                            </p>
                          </div>
                          <div className="text-right hidden xs:block">
                            <span className="text-[10px] font-mono text-zinc-600">{task.dueDate}</span>
                          </div>
                        </div>
                      ))}
                      {(stats?.tasks?.length || 0) === 0 && (
                        <div className="p-8 text-center glass border-dashed border-white/10">
                          <p className="text-sm text-zinc-500">No tasks for today. Relax! ☕</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* 5. MINI STATS ROW */}
                    <div className="glass p-6 space-y-4">
                      <h3 className="text-sm font-mono text-zinc-500 uppercase tracking-widest">Performance</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-violet-400">
                            <Timer size={14} />
                            <span className="text-[10px] font-bold uppercase">Total Time</span>
                          </div>
                          <p className="text-xl font-bold">{Math.floor((stats?.todayMinutes || 0) / 60)}h {(stats?.todayMinutes || 0) % 60}m</p>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-emerald-400">
                            <Zap size={14} />
                            <span className="text-[10px] font-bold uppercase">Sessions</span>
                          </div>
                          <p className="text-xl font-bold">{stats?.recentSessions?.length || 0}</p>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2 text-amber-400 mb-1">
                          <Trophy size={14} />
                          <span className="text-[10px] font-bold uppercase">Top Subject</span>
                        </div>
                        <p className="text-sm font-bold">{stats?.subjects?.[0]?.title || 'None'}</p>
                      </div>
                    </div>

                    {/* 6. SMART SUGGESTION CARD */}
                    <div className="glass p-6 bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 border-violet-500/20">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-xl bg-violet-500/20 text-violet-400">
                          <BarChart3 size={18} />
                        </div>
                        <h3 className="text-sm font-bold">Smart Suggestion</h3>
                      </div>
                      <p className="text-sm text-zinc-300 leading-relaxed italic">
                        "{getSmartSuggestion()}"
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'tasks' && (
              <motion.div 
                key="tasks"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-bold tracking-tight mb-1">Today's <span className="text-violet-400 italic font-normal">Tasks</span></h2>
                    <p className="text-zinc-500 text-sm">{completedTasksCount} of {totalTasksCount} tasks completed</p>
                  </div>
                  <button 
                    onClick={() => setIsAddTaskOpen(true)}
                    className="w-full sm:w-auto px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-2xl font-semibold text-sm transition-all shadow-lg shadow-violet-600/20 flex items-center justify-center gap-2"
                  >
                    <Plus size={18} /> Add New Task
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="glass p-6 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Daily Progress</span>
                    <span className="text-sm font-mono text-violet-400">{Math.round(taskProgress)}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${taskProgress}%` }}
                      className="h-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                    />
                  </div>
                </div>

                {/* Date Selector */}
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {['Today', 'Tomorrow', 'Custom'].map(date => (
                    <button 
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      className={`px-6 py-3 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
                        selectedDate === date 
                          ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' 
                          : 'bg-white/5 text-zinc-500 hover:bg-white/10'
                      }`}
                    >
                      {date}
                    </button>
                  ))}
                </div>

                {/* Task List */}
                <div className="space-y-6">
                  {/* Pending Tasks */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-mono text-zinc-500 uppercase tracking-widest">Pending</h3>
                    <div className="space-y-3">
                      {stats?.tasks?.filter(t => !t.completed).map(task => (
                        <div key={task.id} className="glass p-4 flex items-center gap-4 group hover:border-violet-500/30 transition-all">
                          <button 
                            onClick={() => toggleTask(task.id)}
                            className="w-6 h-6 rounded-lg border-2 border-white/10 hover:border-violet-500/50 flex items-center justify-center transition-all"
                          >
                            <div className="w-3 h-3 rounded-sm bg-transparent group-hover:bg-violet-500/20 transition-all" />
                          </button>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold truncate">{task.title}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-400 text-[8px] font-bold uppercase">
                                {task.subject}
                              </span>
                              <span className="text-[10px] text-zinc-600">• {task.chapter}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-mono text-zinc-600 hidden sm:block">{task.dueDate}</span>
                            <button 
                              onClick={() => deleteTask(task.id)}
                              className="p-2 text-zinc-600 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Completed Tasks */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-mono text-zinc-500 uppercase tracking-widest">Completed</h3>
                    <div className="space-y-3">
                      {stats?.tasks?.filter(t => t.completed).map(task => (
                        <div key={task.id} className="glass p-4 flex items-center gap-4 opacity-60 grayscale-[0.5]">
                          <button 
                            onClick={() => toggleTask(task.id)}
                            className="w-6 h-6 rounded-lg bg-emerald-500 border-2 border-emerald-500 text-white flex items-center justify-center"
                          >
                            <Zap size={12} fill="currentColor" />
                          </button>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold truncate line-through text-zinc-500">{task.title}</h4>
                            <p className="text-[10px] text-zinc-600 uppercase tracking-wider">{task.subject}</p>
                          </div>
                          <button 
                            onClick={() => deleteTask(task.id)}
                            className="p-2 text-zinc-600 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {(stats?.tasks?.length || 0) === 0 && (
                    <div className="p-12 text-center glass border-dashed border-white/10">
                      <Zap size={48} className="mx-auto text-zinc-700 mb-4" />
                      <p className="text-sm text-zinc-500">No tasks for today. Add one to get started!</p>
                    </div>
                  )}
                </div>

                {/* Add Task Modal */}
                <AnimatePresence>
                  {isAddTaskOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsAddTaskOpen(false)}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                      />
                      <motion.div 
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md glass p-8 space-y-6"
                      >
                        <div className="flex justify-between items-center">
                          <h3 className="text-xl font-bold">New Study Task</h3>
                          <button onClick={() => setIsAddTaskOpen(false)} className="text-zinc-500 hover:text-white">
                            <Minimize2 size={20} />
                          </button>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-[10px] mono-label">Task Title</label>
                            <input 
                              type="text" 
                              value={taskForm.title}
                              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                              placeholder="e.g. Physics - Motion" 
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-violet-500/50"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] mono-label">Subject</label>
                              <select 
                                value={taskForm.subject}
                                onChange={(e) => setTaskForm({ ...taskForm, subject: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none appearance-none"
                              >
                                {(stats?.subjects || []).map(s => (
                                  <option key={s.id} value={s.title}>{s.title}</option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] mono-label">Priority</label>
                              <select 
                                value={taskForm.priority}
                                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none appearance-none"
                              >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={addTask}
                          disabled={!taskForm.title}
                          className="w-full py-4 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-violet-600/20"
                        >
                          Save Task
                        </button>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div 
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-bold tracking-tight mb-2">Study <span className="display-text italic font-normal text-violet-400">Analytics</span></h2>
                    <p className="text-zinc-500 text-sm">Detailed breakdown of your focus performance.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                  <div className="glass p-6 lg:p-8 h-[350px] lg:h-[400px]">
                    <h3 className="text-lg font-bold mb-6 lg:mb-8">Weekly Activity</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats?.analytics || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis 
                          dataKey="day" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#71717a', fontSize: 10 }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#71717a', fontSize: 10 }}
                        />
                        <Tooltip 
                          cursor={{ fill: '#ffffff05' }}
                          contentStyle={{ 
                            backgroundColor: '#18181b', 
                            border: '1px solid #ffffff10',
                            borderRadius: '12px',
                            fontSize: '10px'
                          }}
                        />
                        <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                          {(stats?.analytics || []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.minutes >= (stats?.targetMinutes || 180) ? '#8B5CF6' : '#ffffff10'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="glass p-6 lg:p-8 h-[350px] lg:h-[400px]">
                    <h3 className="text-lg font-bold mb-6 lg:mb-8">Subject Focus</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats?.subjects || []}
                          dataKey="minutes"
                          nameKey="title"
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={5}
                          stroke="none"
                        >
                          {(stats?.subjects || []).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#18181b', 
                            border: '1px solid #ffffff10',
                            borderRadius: '12px',
                            fontSize: '10px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass p-6 text-center">
                    <p className="mono-label mb-2">Avg. Session</p>
                    <h4 className="text-2xl font-bold">42m</h4>
                  </div>
                  <div className="glass p-6 text-center">
                    <p className="mono-label mb-2">Peak Day</p>
                    <h4 className="text-2xl font-bold text-violet-400">Thursday</h4>
                  </div>
                  <div className="glass p-6 text-center">
                    <p className="mono-label mb-2">Completion Rate</p>
                    <h4 className="text-2xl font-bold text-emerald-400">88%</h4>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'subjects' && (
              <motion.div 
                key="subjects"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                  <div>
                    <h2 className="text-3xl lg:text-4xl font-bold tracking-tight mb-2">Your <span className="display-text italic font-normal text-violet-400">Subjects</span></h2>
                    <p className="text-zinc-500 text-sm">Manage and track your learning areas.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(stats?.subjects || []).map(subject => (
                    <div key={subject.id} className="glass p-6 glass-hover group">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${subject.color}15`, color: subject.color }}>
                          <BookOpen size={24} />
                        </div>
                        <button className="text-zinc-600 hover:text-rose-500 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <h3 className="text-xl font-bold mb-1">{subject.title}</h3>
                      <p className="text-xs text-zinc-500 font-mono mb-6">{subject.minutes} MINUTES TOTAL</p>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full" style={{ width: '65%', backgroundColor: subject.color }} />
                      </div>
                    </div>
                  ))}
                  
                  <div className="glass p-6 border-dashed border-white/10 flex flex-col items-center justify-center gap-4 group cursor-pointer hover:bg-white/5 transition-all">
                    <div className="w-12 h-12 rounded-full border border-dashed border-white/20 flex items-center justify-center text-zinc-500 group-hover:text-violet-400 group-hover:border-violet-500/50 transition-all">
                      <Plus size={24} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold">Add New Subject</p>
                      <p className="text-xs text-zinc-500">Expand your knowledge base</p>
                    </div>
                  </div>
                </div>

                <div className="glass p-8 max-w-xl">
                  <h3 className="text-lg font-bold mb-6">Create Subject</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] mono-label">Subject Name</label>
                      <input 
                        type="text" 
                        value={newSubjectName}
                        onChange={(e) => setNewSubjectName(e.target.value)}
                        placeholder="e.g. Machine Learning" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-violet-500/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] mono-label">Theme Color</label>
                      <div className="flex gap-3">
                        {['#8B5CF6', '#F59E0B', '#10B981', '#EF4444', '#3B82F6', '#EC4899'].map(c => (
                          <button 
                            key={c}
                            onClick={() => setNewSubjectColor(c)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${newSubjectColor === c ? 'border-white scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={addSubject}
                      disabled={isSaving || !newSubjectName}
                      className="w-full py-4 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                    >
                      {isSaving ? 'Creating...' : <><Plus size={18} /> Create Subject</>}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8 max-w-2xl"
              >
                <div>
                  <h2 className="text-4xl font-bold tracking-tight mb-2">System <span className="display-text italic font-normal text-violet-400">Settings</span></h2>
                  <p className="text-zinc-500 text-sm">Configure your personal study environment.</p>
                </div>

                <div className="glass p-8 space-y-8">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-[1px]">
                      <div className="w-full h-full rounded-[23px] bg-[#0A0A0B] flex items-center justify-center overflow-hidden">
                        <img src="https://picsum.photos/seed/user/200/200" alt="Avatar" className="w-full h-full object-cover opacity-80" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Alex Johnson</h3>
                      <p className="text-sm text-zinc-500">Elite Member since March 2026</p>
                      <button className="text-xs text-violet-400 mt-2 font-mono hover:underline">CHANGE_AVATAR</button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold flex items-center gap-2">
                        <Timer size={16} className="text-violet-400" /> Focus Goals
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[120, 180, 240, 300].map(goal => (
                          <button 
                            key={goal}
                            onClick={() => updateGoal(goal)}
                            className={`p-4 rounded-xl border transition-all text-left ${stats?.targetMinutes === goal ? 'bg-violet-600/10 border-violet-500 text-violet-400' : 'bg-white/5 border-white/5 text-zinc-500 hover:border-white/20'}`}
                          >
                            <p className="text-xs mono-label mb-1">Daily Target</p>
                            <p className="text-lg font-bold">{goal}m</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-bold flex items-center gap-2">
                        <Bell size={16} className="text-violet-400" /> Notifications
                      </h4>
                      <div className="space-y-2">
                        {['Session Reminders', 'Daily Goal Alerts', 'Streak Milestones'].map(n => (
                          <div key={n} className="flex justify-between items-center p-4 rounded-xl bg-white/5">
                            <span className="text-sm text-zinc-300">{n}</span>
                            <div className="w-10 h-5 bg-violet-600 rounded-full relative">
                              <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row gap-4">
                      <button className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                        <RotateCcw size={18} /> Reset All Data
                      </button>
                      <button className="flex-1 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-600/20">
                        <Save size={18} /> Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'timer' && (
              <motion.div 
                key="timer"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`flex flex-col items-center justify-center min-h-[600px] transition-all duration-1000 ${isFocusMode ? 'fixed inset-0 z-50 bg-[#0A0A0B] p-12' : ''}`}
              >
                <div className="w-full flex justify-between items-center mb-12">
                  <div className="space-y-1">
                    <p className="mono-label">Focus Session</p>
                    <h2 className="text-3xl font-bold tracking-tight">
                      {selectedSubject ? selectedSubject.title : 'Select a Subject'}
                    </h2>
                  </div>
                  <button 
                    onClick={() => setIsFocusMode(!isFocusMode)}
                    className="p-4 rounded-2xl glass glass-hover text-zinc-400"
                  >
                    {isFocusMode ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                  </button>
                </div>

                <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle 
                      cx="50%" cy="50%" r="45%" 
                      className="fill-none stroke-white/5 stroke-[6] sm:stroke-[8]"
                    />
                    <motion.circle 
                      cx="50%" cy="50%" r="45%" 
                      className={`fill-none stroke-[6] sm:stroke-[8] timer-glow transition-colors duration-500 ${timerActive ? 'stroke-violet-500' : 'stroke-zinc-600'}`}
                      strokeDasharray="100%"
                      animate={{ 
                        strokeDashoffset: `${100 - (100 * (seconds % 3600) / 3600)}%`,
                        opacity: timerActive ? [0.7, 1, 0.7] : 1
                      }}
                      transition={{ 
                        strokeDashoffset: { duration: 1, ease: "linear" },
                        opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span 
                      key={seconds}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ 
                        y: 0, 
                        opacity: 1,
                        scale: timerActive ? [1, 1.02, 1] : 1
                      }}
                      transition={{
                        scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      }}
                      className={`text-5xl sm:text-7xl font-bold tracking-tighter tabular-nums transition-colors duration-500 ${timerActive ? 'text-white' : 'text-zinc-500'}`}
                    >
                      {formatTime(seconds)}
                    </motion.span>
                    <p className="text-zinc-500 text-xs sm:text-sm font-mono mt-2 tracking-widest uppercase">Minutes</p>
                  </div>
                </div>

                <div className="flex gap-4 sm:gap-6 mt-12 sm:mt-16">
                  {/* Start / Pause / Resume */}
                  {!timerActive ? (
                    <button 
                      onClick={() => setTimerActive(true)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95 shadow-2xl ${
                        seconds > 0 
                          ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/40' 
                          : 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/40'
                      } text-white`}
                      title={seconds > 0 ? "Resume" : "Start"}
                    >
                      <Play size={24} sm:size={28} fill="currentColor" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => setTimerActive(false)}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-xl transition-all hover:scale-110 active:scale-95 border border-white/10"
                      title="Pause"
                    >
                      <Pause size={24} sm:size={28} fill="currentColor" />
                    </button>
                  )}
                  
                  {/* Reset */}
                  <button 
                    onClick={resetTimer}
                    disabled={seconds === 0}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 flex items-center justify-center backdrop-blur-xl transition-all hover:scale-110 active:scale-95 border border-white/5 disabled:opacity-30 disabled:hover:scale-100"
                    title="Reset"
                  >
                    <RotateCcw size={24} sm:size={28} />
                  </button>

                  {/* Finish */}
                  <button 
                    onClick={finishSession}
                    disabled={seconds < 10} // Minimum 10s to finish
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 flex items-center justify-center backdrop-blur-xl transition-all hover:scale-110 active:scale-95 border border-rose-500/20 disabled:opacity-30 disabled:hover:scale-100"
                    title="Finish & Save"
                  >
                    <Square size={24} sm:size={28} fill="currentColor" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-6 sm:gap-12 mt-16 sm:mt-20 w-full">
                  <div className="text-center space-y-1 sm:space-y-2">
                    <p className="text-[10px] mono-label">Rewards</p>
                    <p className="text-lg sm:text-2xl font-bold text-yellow-500 flex items-center justify-center gap-1 sm:gap-2">
                      <Coins size={16} sm:size={20} fill="currentColor" />
                      {seconds >= 60 ? Math.max(10, Math.floor(seconds / 60) * 2) : 0}
                    </p>
                  </div>
                  <div className="text-center space-y-1 sm:space-y-2">
                    <p className="text-[10px] mono-label">Efficiency</p>
                    <p className="text-lg sm:text-2xl font-bold text-emerald-500">
                      {seconds > 0 ? (Math.min(100, 95 + Math.random() * 5)).toFixed(1) : '0.0'}%
                    </p>
                  </div>
                  <div className="text-center space-y-1 sm:space-y-2">
                    <p className="text-[10px] mono-label">Focus</p>
                    <p className="text-lg sm:text-2xl font-bold text-violet-400">
                      {seconds < 300 ? 'Light' : seconds < 1200 ? 'Mod' : 'Deep'}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
