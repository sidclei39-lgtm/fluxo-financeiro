import React from 'react';
import { Target, AlertTriangle, Users, TrendingUp, CheckCircle, Table, Clapperboard, BarChart2, Workflow } from 'lucide-react';

interface SidebarProps {
  currentView: 'radar' | 'prospect' | 'table' | 'content' | 'results' | 'flowchart';
  setView: (view: 'radar' | 'prospect' | 'table' | 'content' | 'results' | 'flowchart') => void;
  dailyCount: number;
  dailyGoal: number;
  totalGoalValue: number;
  currentValue: number;
  userName: string;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setView,
  dailyCount,
  dailyGoal,
  totalGoalValue,
  currentValue,
  userName,
  onLogout
}) => {
  const progressPercent = Math.min((currentValue / totalGoalValue) * 100, 100);
  const isBehindSchedule = dailyCount < dailyGoal;

  return (
    <div className="w-full md:w-64 bg-slate-900 text-white flex flex-col h-auto md:h-screen sticky top-0 z-50">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
          Fluxo Financeiro
        </h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">Automated CRM</p>
      </div>

      <div className="p-6 space-y-8 flex-1 overflow-y-auto">
        {/* Goal Tracker */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <span className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <TrendingUp size={16} /> Meta Mensal
            </span>
            <span className="text-sm font-bold text-emerald-400">
              R$ {currentValue.toLocaleString('pt-BR')} / {totalGoalValue.toLocaleString('pt-BR')}
            </span>
          </div>
          <div className="h-3 w-full bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Daily Grind */}
        <div className={`p-4 rounded-xl border ${isBehindSchedule ? 'bg-red-900/20 border-red-500/50' : 'bg-slate-800 border-slate-700'}`}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-slate-200">Daily Grind</span>
            <span className={`text-xl font-black ${isBehindSchedule ? 'text-red-400' : 'text-emerald-400'}`}>
              {dailyCount}/{dailyGoal}
            </span>
          </div>
          {isBehindSchedule ? (
            <div className="flex items-start gap-2 mt-3">
              <AlertTriangle className="text-red-500 shrink-0" size={18} />
              <p className="text-xs font-bold text-red-400 leading-relaxed">
                VOCÊ ESTÁ EM DÍVIDA COM O SEU FUTURO. BATA A META.
              </p>
            </div>
          ) : (
             <div className="flex items-start gap-2 mt-3">
              <CheckCircle className="text-emerald-500 shrink-0" size={18} />
              <p className="text-xs font-bold text-emerald-400 leading-relaxed">
                Ritmo excelente. Continue esmagando.
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="space-y-2 mt-8">
          <button
            onClick={() => setView('radar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              currentView === 'radar' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Target size={20} />
            O Radar
          </button>
          <button
            onClick={() => setView('prospect')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              currentView === 'prospect' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users size={20} />
            Nova Prospecção
          </button>
           <button
            onClick={() => setView('flowchart')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              currentView === 'flowchart' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Workflow size={20} />
            Fluxo do Funil
          </button>
          <button
            onClick={() => setView('content')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              currentView === 'content' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Clapperboard size={20} />
            Criação de Conteúdo
          </button>
          <button
            onClick={() => setView('table')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              currentView === 'table' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Table size={20} />
            Base de Leads
          </button>
           <button
            onClick={() => setView('results')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
              currentView === 'results' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BarChart2 size={20} />
            Resultados Gerais
          </button>
        </nav>
      </div>
      
      <div className="p-4 border-t border-slate-800 space-y-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{userName}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Consultor</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-900/20 transition-all"
        >
          Sair do Sistema
        </button>
        <div className="text-center text-[10px] text-slate-600">
          v1.0.0 &copy; 2024
        </div>
      </div>
    </div>
  );
};