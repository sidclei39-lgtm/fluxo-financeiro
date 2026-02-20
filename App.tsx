import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { LeadCard } from './components/LeadCard';
import { Auth } from './components/Auth';
import { User, Lead, LeadStatus, Interaction, STATUS_COLORS, STATUS_LABELS, LeadObjective, OBJECTIVE_LABELS, DailyStats } from './types';
import { PlusCircle, Search, RefreshCw, CheckCircle, ArrowUpDown, TrendingUp, Clock, Table, Instagram, Phone, Scale, Dumbbell, Apple, Salad, Clapperboard, Video, Image as ImageIcon, Award, BarChart2, Calendar, Workflow, ArrowRight } from 'lucide-react';

const STORAGE_KEY = 'fluxo_cremoso_leads_v1';
const DAILY_TRACKER_KEY = 'fluxo_cremoso_daily_v1';
const CONTENT_TRACKER_KEY = 'fluxo_cremoso_content_v1';
const HISTORY_KEY = 'fluxo_cremoso_history_full_v1';

// Helper to get today at 00:00:00
const getToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (dateStr: string, days: number): string => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'radar' | 'prospect' | 'table' | 'content' | 'results' | 'flowchart'>('radar');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [dailyActions, setDailyActions] = useState<number>(0);
  const [lastActiveDate, setLastActiveDate] = useState<string>(new Date().toDateString());
  
  // Content Metrics State
  const [contentMetrics, setContentMetrics] = useState({ 
    date: new Date().toDateString(), 
    posts: 0, 
    stories: 0 
  });

  // History State
  const [history, setHistory] = useState<Record<string, DailyStats>>({});
  
  // Sorting State
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');

  // Form State
  const [newName, setNewName] = useState('');
  const [newInsta, setNewInsta] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPotential, setNewPotential] = useState<'low' | 'medium' | 'high'>('medium');
  const [newObjective, setNewObjective] = useState<LeadObjective>('weight_loss');

  // Load Data
  useEffect(() => {
    const savedLeads = localStorage.getItem(STORAGE_KEY);
    const savedDaily = localStorage.getItem(DAILY_TRACKER_KEY);
    const savedContent = localStorage.getItem(CONTENT_TRACKER_KEY);
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    const savedUser = localStorage.getItem('fluxo_current_user');

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    if (savedLeads) {
      const parsedLeads = JSON.parse(savedLeads);
      // Migration for existing leads without score
      const migratedLeads = parsedLeads.map((l: any) => ({
        ...l,
        score: l.score !== undefined ? l.score : 10,
        potential: l.potential || 'low',
        scoreHistory: l.scoreHistory || [
          {
            date: new Date().toISOString(),
            score: l.score !== undefined ? l.score : 10,
            reason: 'Migração de dados'
          }
        ],
        phone: l.phone || '',
        objective: l.objective || undefined
      }));
      setLeads(migratedLeads);
    }
    
    if (savedDaily) {
      const { count, date } = JSON.parse(savedDaily);
      // Reset daily counter if it's a new day
      if (date !== new Date().toDateString()) {
        setDailyActions(0);
        setLastActiveDate(new Date().toDateString());
      } else {
        setDailyActions(count);
        setLastActiveDate(date);
      }
    }

    if (savedContent) {
      const parsedContent = JSON.parse(savedContent);
      if (parsedContent.date !== new Date().toDateString()) {
        // Reset content for new day
        setContentMetrics({ date: new Date().toDateString(), posts: 0, stories: 0 });
      } else {
        setContentMetrics(parsedContent);
      }
    }

    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save Data & Sync History
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem(DAILY_TRACKER_KEY, JSON.stringify({ count: dailyActions, date: lastActiveDate }));
  }, [dailyActions, lastActiveDate]);

  useEffect(() => {
    localStorage.setItem(CONTENT_TRACKER_KEY, JSON.stringify(contentMetrics));
  }, [contentMetrics]);

  // Sync current stats to history whenever they change
  useEffect(() => {
    const today = new Date().toDateString();
    
    // Calculate score: Post=50, Story=10, Action=5
    const score = (contentMetrics.posts * 50) + (contentMetrics.stories * 10) + (dailyActions * 5);

    setHistory(prev => {
      const newHistory = {
        ...prev,
        [today]: {
          date: today,
          posts: contentMetrics.posts,
          stories: contentMetrics.stories,
          actions: dailyActions,
          score: score
        }
      };
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      return newHistory;
    });
  }, [dailyActions, contentMetrics]);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('fluxo_current_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('fluxo_current_user');
  };

  const incrementDailyAction = () => {
    setDailyActions(prev => prev + 1);
    setLastActiveDate(new Date().toDateString());
  };

  const addLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newInsta) return;

    const today = new Date().toISOString();
    const nextAction = addDays(today, 3);

    // Initial Score Calculation
    let initialScore = 10;
    if (newPotential === 'medium') initialScore = 30;
    if (newPotential === 'high') initialScore = 60;

    const newLead: Lead = {
      id: crypto.randomUUID(),
      name: newName,
      instagram: newInsta,
      phone: newPhone,
      objective: newObjective,
      status: LeadStatus.INPUT,
      lastContactDate: today,
      nextActionDate: nextAction,
      score: initialScore,
      potential: newPotential,
      history: [{
        date: today,
        type: 'CREATE',
        note: `Lead cadastrado. Potencial: ${newPotential.toUpperCase()}. Objetivo: ${OBJECTIVE_LABELS[newObjective].label}`
      }],
      scoreHistory: [{
        date: today,
        score: initialScore,
        reason: `Score Inicial (${newPotential})`
      }]
    };

    setLeads(prev => [...prev, newLead]);
    setNewName('');
    setNewInsta('');
    setNewPhone('');
    setNewPotential('medium');
    setNewObjective('weight_loss');
    incrementDailyAction();
    setCurrentView('radar'); 
    alert(`Lead adicionado com Score Inicial: ${initialScore}`);
  };

  // The "Magic Button" Logic
  const handleAdvanceFlow = (lead: Lead) => {
    const today = new Date().toISOString();
    let newStatus = lead.status;
    let daysToAdd = 0;
    let note = '';
    
    // Score decay on ignore/advance (cooling down)
    const newScore = Math.max(0, (lead.score || 0) - 5);
    const scoreReason = 'Sem resposta (-5)';

    switch (lead.status) {
      case LeadStatus.INPUT:
        newStatus = LeadStatus.VACUUM_1; 
        daysToAdd = 3; 
        note = 'Sem resposta na abordagem inicial. Movido para Vácuo 1.';
        break;

      case LeadStatus.VACUUM_1:
        newStatus = LeadStatus.VACUUM_2;
        daysToAdd = 7;
        note = 'Sem resposta no Vácuo 1. Movido para Vácuo 2.';
        break;

      case LeadStatus.VACUUM_2:
        newStatus = LeadStatus.LAST_ATTEMPT;
        daysToAdd = 7;
        note = 'Sem resposta no Vácuo 2. Última tentativa agendada.';
        break;

      case LeadStatus.LAST_ATTEMPT:
        newStatus = LeadStatus.LOST;
        daysToAdd = 0; 
        note = 'Ignorou total. Lead marcado como perdido.';
        break;
        
      default:
        return;
    }

    const nextDate = addDays(today, daysToAdd);

    const updatedLead: Lead = {
      ...lead,
      status: newStatus,
      lastContactDate: today,
      nextActionDate: nextDate,
      score: newScore,
      history: [
        ...lead.history,
        { date: today, type: 'ADVANCE', note: `${note} Score atualizado: ${newScore}` }
      ],
      scoreHistory: [
        ...(lead.scoreHistory || []),
        { date: today, score: newScore, reason: scoreReason }
      ]
    };

    setLeads(prev => prev.map(l => l.id === lead.id ? updatedLead : l));
    incrementDailyAction();
  };

  const handleResponse = (lead: Lead) => {
    const today = new Date().toISOString();
    
    // Big score boost on response
    const newScore = (lead.score || 0) + 50;
    const scoreReason = 'Respondeu (+50)';

    const updatedLead: Lead = {
      ...lead,
      status: LeadStatus.CONVERSING,
      lastContactDate: today,
      nextActionDate: addDays(today, 1), // Check daily
      score: newScore,
      history: [
        ...lead.history,
        { date: today, type: 'RESPONSE', note: `Lead respondeu! Score +50. Total: ${newScore}` }
      ],
      scoreHistory: [
        ...(lead.scoreHistory || []),
        { date: today, score: newScore, reason: scoreReason }
      ]
    };

    setLeads(prev => prev.map(l => l.id === lead.id ? updatedLead : l));
    incrementDailyAction();
  };

  const handleAddPost = () => {
    setContentMetrics(prev => ({ ...prev, posts: prev.posts + 1 }));
  };

  const handleAddStory = () => {
    setContentMetrics(prev => ({ ...prev, stories: prev.stories + 1 }));
  };

  // Filter for Dashboard ("O Radar")
  const todayDate = getToday();
  
  const dueLeads = leads.filter(lead => {
    if (lead.status === LeadStatus.LOST) return false;
    const actionDate = new Date(lead.nextActionDate);
    actionDate.setHours(0,0,0,0);
    return actionDate <= todayDate;
  });

  // Sorting Logic for Radar
  const sortedLeads = [...dueLeads].sort((a, b) => {
    if (sortBy === 'score') {
      return (b.score || 0) - (a.score || 0); // Descending score
    }
    return new Date(a.lastContactDate).getTime() - new Date(b.lastContactDate).getTime();
  });

  // Sorting Logic for Table (All leads)
  const allLeadsSorted = [...leads].sort((a, b) => {
     if (a.status === b.status) {
        return new Date(b.lastContactDate).getTime() - new Date(a.lastContactDate).getTime();
     }
     return 0; 
  });

  // Prepare History Data for Chart (Last 7 days)
  const getHistoryData = () => {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toDateString();
      days.push({
        displayDate: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        ...history[dateStr] || { posts: 0, stories: 0, actions: 0, score: 0 }
      });
    }
    return days;
  };
  
  const historyData = getHistoryData();
  const maxScore = Math.max(...historyData.map(d => d.score), 100);

  const moneyOnTable = dueLeads.length > 0;

  const getWhatsappLink = (phone: string) => {
    const cleanNum = phone.replace(/\D/g, '');
    return `https://wa.me/55${cleanNum}`;
  };

  const getObjectiveIcon = (objective?: LeadObjective) => {
    if (!objective) return <span className="text-slate-400 text-xs">-</span>;
    const config = OBJECTIVE_LABELS[objective];
    // Map string name to component
    const IconComponent = objective === 'weight_loss' ? Scale : objective === 'muscle_gain' ? Dumbbell : Salad;
    
    return (
      <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold border ${config.color}`}>
        <IconComponent size={12} />
        {config.label}
      </div>
    );
  };

  // Pipeline Metrics
  const pipelineStats = {
    [LeadStatus.INPUT]: leads.filter(l => l.status === LeadStatus.INPUT).length,
    [LeadStatus.VACUUM_1]: leads.filter(l => l.status === LeadStatus.VACUUM_1).length,
    [LeadStatus.VACUUM_2]: leads.filter(l => l.status === LeadStatus.VACUUM_2).length,
    [LeadStatus.LAST_ATTEMPT]: leads.filter(l => l.status === LeadStatus.LAST_ATTEMPT).length,
    [LeadStatus.CONVERSING]: leads.filter(l => l.status === LeadStatus.CONVERSING).length,
    [LeadStatus.LOST]: leads.filter(l => l.status === LeadStatus.LOST).length,
  };
  
  const totalActive = leads.length - pipelineStats[LeadStatus.LOST] - pipelineStats[LeadStatus.CONVERSING];

  const renderLeadList = (status: LeadStatus) => {
    const stageLeads = leads.filter(l => l.status === status);
    if (stageLeads.length === 0) return <p className="text-xs text-slate-400 mt-4 italic text-center">Nenhum lead nesta etapa.</p>;
    
    return (
      <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1">
        {stageLeads.map(lead => (
          <div key={lead.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-100 hover:bg-white hover:shadow-sm transition-all group/item">
            <div className="flex flex-col">
              <span className="font-bold text-slate-700 text-sm">{lead.name}</span>
              <a 
                href={`https://instagram.com/${lead.instagram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-slate-400 flex items-center gap-1 hover:text-pink-600 hover:underline transition-colors"
              >
                 <Instagram size={10} /> {lead.instagram}
              </a>
            </div>
            <div className="flex items-center gap-2">
               <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${lead.score >= 50 ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'}`}>
                 {lead.score} pts
               </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <Sidebar 
        currentView={currentView}
        setView={setCurrentView}
        dailyCount={dailyActions}
        dailyGoal={12}
        totalGoalValue={5000}
        currentValue={leads.filter(l => l.status === LeadStatus.CONVERSING).length * 150} 
        userName={user.name}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {/* Banner Alert (Only show on Radar) */}
        {currentView === 'radar' && moneyOnTable && (
          <div className="mb-8 bg-gradient-to-r from-indigo-900 to-slate-900 rounded-2xl p-6 shadow-xl border-l-8 border-emerald-400 flex items-center justify-between animate-fade-in-up">
            <div>
              <h2 className="text-2xl font-black text-white mb-1 tracking-tight">DINHEIRO NA MESA</h2>
              <p className="text-slate-300 font-medium">Recupere esses {dueLeads.length} leads ou aceite ser pobre.</p>
            </div>
            <div className="hidden md:block bg-white/10 p-3 rounded-full">
               <RefreshCw className="text-emerald-400 animate-spin-slow" size={32} />
            </div>
          </div>
        )}

        {/* --- VIEW: RADAR --- */}
        {currentView === 'radar' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Search className="text-indigo-600" /> O Radar
              </h2>
              
              <div className="flex items-center gap-3">
                <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
                  <button
                    onClick={() => setSortBy('date')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1 transition-all ${
                      sortBy === 'date' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Clock size={14} /> Data
                  </button>
                  <button
                    onClick={() => setSortBy('score')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1 transition-all ${
                      sortBy === 'score' ? 'bg-rose-100 text-rose-700' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <TrendingUp size={14} /> Score
                  </button>
                </div>
                
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold">
                  {dueLeads.length} ações
                </span>
              </div>
            </div>

            {sortedLeads.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                <div className="inline-block p-4 rounded-full bg-slate-50 mb-4">
                  <CheckCircle className="text-slate-400" size={48} />
                </div>
                <h3 className="text-xl font-bold text-slate-700">Tudo limpo por aqui.</h3>
                <p className="text-slate-500 mt-2">Vá prospectar novos leads para encher o funil.</p>
                <button 
                  onClick={() => setCurrentView('prospect')}
                  className="mt-6 px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Ir para Prospecção
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {sortedLeads.map(lead => (
                  <LeadCard 
                    key={lead.id} 
                    lead={lead} 
                    onAdvance={handleAdvanceFlow}
                    onResponse={handleResponse}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- VIEW: PROSPECT --- */}
        {currentView === 'prospect' && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <PlusCircle className="text-indigo-600" /> Nova Prospecção
            </h2>
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <form onSubmit={addLead} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Nome do Lead</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                    placeholder="Ex: João Silva"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Instagram</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400">@</span>
                    <input
                      type="text"
                      value={newInsta}
                      onChange={(e) => setNewInsta(e.target.value)}
                      className="w-full pl-9 pr-4 py-3 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                      placeholder="joaosilva"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">WhatsApp / Telefone <span className="text-slate-400 font-normal">(Opcional)</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400"><Phone size={16} /></span>
                    <input
                      type="text"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Objetivo do Cliente</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewObjective('weight_loss')}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold border transition-all ${
                        newObjective === 'weight_loss' 
                          ? 'bg-cyan-100 border-cyan-300 text-cyan-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <Scale size={18} /> Emagrecimento
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewObjective('muscle_gain')}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold border transition-all ${
                        newObjective === 'muscle_gain' 
                          ? 'bg-purple-100 border-purple-300 text-purple-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <Dumbbell size={18} /> Hipertrofia
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewObjective('reeducation')}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold border transition-all ${
                        newObjective === 'reeducation' 
                          ? 'bg-green-100 border-green-300 text-green-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <Salad size={18} /> Reeducação
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Potencial do Lead (Score Inicial)</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewPotential('low')}
                      className={`py-3 rounded-lg text-sm font-bold border transition-all ${
                        newPotential === 'low' 
                          ? 'bg-slate-200 border-slate-300 text-slate-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      ❄️ Frio (10)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPotential('medium')}
                      className={`py-3 rounded-lg text-sm font-bold border transition-all ${
                        newPotential === 'medium' 
                          ? 'bg-amber-100 border-amber-300 text-amber-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      🔥 Morno (30)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewPotential('high')}
                      className={`py-3 rounded-lg text-sm font-bold border transition-all ${
                        newPotential === 'high' 
                          ? 'bg-rose-100 border-rose-300 text-rose-800' 
                          : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      🚀 Quente (60)
                    </button>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-transform active:scale-[0.98] shadow-lg shadow-slate-900/20"
                  >
                    Cadastrar e Iniciar Fluxo (+3 Dias)
                  </button>
                  <p className="text-center text-xs text-slate-400 mt-4">
                    Ao cadastrar, o lead entra automaticamente no estágio 0 com retorno programado para daqui a 3 dias.
                  </p>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* --- VIEW: FLOWCHART (Funnel) --- */}
        {currentView === 'flowchart' && (
           <div className="max-w-5xl mx-auto">
             <div className="mb-8">
               <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                 <Workflow className="text-indigo-600" /> Fluxo do Funil
               </h2>
               <p className="text-slate-500 mt-1">Visualize onde seus leads estão travados no Fluxo Financeiro.</p>
             </div>

             <div className="space-y-6">
                {/* Stage 1: Input */}
                <div className="relative flex flex-col md:flex-row items-center gap-6 group">
                   <div className="flex-1 w-full bg-white border border-blue-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                      <div className="absolute left-0 top-0 h-full w-2 bg-blue-400"></div>
                      <div className="flex justify-between items-start">
                         <div>
                            <h3 className="font-bold text-slate-800 text-lg">Abordagem Inicial</h3>
                            <p className="text-sm text-slate-500">Aguardando 3 dias para Vácuo 1</p>
                         </div>
                         <span className="text-3xl font-black text-blue-500">{pipelineStats[LeadStatus.INPUT]}</span>
                      </div>
                      <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-400 transition-all duration-1000" 
                          style={{ width: totalActive > 0 ? `${(pipelineStats[LeadStatus.INPUT] / totalActive) * 100}%` : '0%' }} 
                        />
                      </div>
                      {renderLeadList(LeadStatus.INPUT)}
                   </div>
                   <div className="hidden md:flex flex-col items-center justify-center text-slate-300">
                      <ArrowRight size={24} />
                   </div>
                </div>

                {/* Stage 2: Vacuum 1 */}
                <div className="relative flex flex-col md:flex-row items-center gap-6 group">
                   <div className="flex-1 w-full bg-white border border-yellow-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                      <div className="absolute left-0 top-0 h-full w-2 bg-yellow-400"></div>
                      <div className="flex justify-between items-start">
                         <div>
                            <h3 className="font-bold text-slate-800 text-lg">Vácuo 1</h3>
                            <p className="text-sm text-slate-500">Aguardando 7 dias para Vácuo 2</p>
                         </div>
                         <span className="text-3xl font-black text-yellow-500">{pipelineStats[LeadStatus.VACUUM_1]}</span>
                      </div>
                       <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-yellow-400 transition-all duration-1000" 
                          style={{ width: totalActive > 0 ? `${(pipelineStats[LeadStatus.VACUUM_1] / totalActive) * 100}%` : '0%' }} 
                        />
                      </div>
                      {renderLeadList(LeadStatus.VACUUM_1)}
                   </div>
                    <div className="hidden md:flex flex-col items-center justify-center text-slate-300">
                      <ArrowRight size={24} />
                   </div>
                </div>

                {/* Stage 3: Vacuum 2 */}
                <div className="relative flex flex-col md:flex-row items-center gap-6 group">
                   <div className="flex-1 w-full bg-white border border-orange-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                      <div className="absolute left-0 top-0 h-full w-2 bg-orange-400"></div>
                      <div className="flex justify-between items-start">
                         <div>
                            <h3 className="font-bold text-slate-800 text-lg">Vácuo 2</h3>
                            <p className="text-sm text-slate-500">Aguardando 7 dias para Última Tentativa</p>
                         </div>
                         <span className="text-3xl font-black text-orange-500">{pipelineStats[LeadStatus.VACUUM_2]}</span>
                      </div>
                       <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-400 transition-all duration-1000" 
                          style={{ width: totalActive > 0 ? `${(pipelineStats[LeadStatus.VACUUM_2] / totalActive) * 100}%` : '0%' }} 
                        />
                      </div>
                      {renderLeadList(LeadStatus.VACUUM_2)}
                   </div>
                   <div className="hidden md:flex flex-col items-center justify-center text-slate-300">
                      <ArrowRight size={24} />
                   </div>
                </div>

                {/* Stage 4: Last Attempt */}
                 <div className="relative flex flex-col md:flex-row items-center gap-6 group">
                   <div className="flex-1 w-full bg-white border border-red-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                      <div className="absolute left-0 top-0 h-full w-2 bg-red-400"></div>
                      <div className="flex justify-between items-start">
                         <div>
                            <h3 className="font-bold text-slate-800 text-lg">Última Tentativa</h3>
                            <p className="text-sm text-slate-500">Fluxo final. Ou converte ou perde.</p>
                         </div>
                         <span className="text-3xl font-black text-red-500">{pipelineStats[LeadStatus.LAST_ATTEMPT]}</span>
                      </div>
                       <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-400 transition-all duration-1000" 
                          style={{ width: totalActive > 0 ? `${(pipelineStats[LeadStatus.LAST_ATTEMPT] / totalActive) * 100}%` : '0%' }} 
                        />
                      </div>
                      {renderLeadList(LeadStatus.LAST_ATTEMPT)}
                   </div>
                </div>
                
                {/* Stats Summary */}
                <div className="grid grid-cols-2 gap-4 mt-8">
                   <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-center">
                      <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Conversões</p>
                      <span className="text-3xl font-black text-emerald-700">{pipelineStats[LeadStatus.CONVERSING]}</span>
                   </div>
                    <div className="bg-slate-100 border border-slate-200 p-4 rounded-xl text-center">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Perdas / Arquivados</p>
                      <span className="text-3xl font-black text-slate-600">{pipelineStats[LeadStatus.LOST]}</span>
                   </div>
                </div>

             </div>
           </div>
        )}
        
        {/* --- VIEW: CONTENT --- */}
        {currentView === 'content' && (
          <div className="max-w-4xl mx-auto">
             <div className="mb-8 flex flex-col md:flex-row justify-between items-end gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <Clapperboard className="text-indigo-600" /> Criação de Conteúdo
                </h2>
                <p className="text-slate-500 mt-1">Consistência é a chave. Bata a meta de postagens diárias.</p>
              </div>
              
              <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
                <Award className="text-indigo-600" size={20} />
                <span className="font-bold text-indigo-900 text-lg">
                  {contentMetrics.posts * 50 + contentMetrics.stories * 10} pts
                </span>
                <span className="text-xs text-indigo-400 font-medium uppercase tracking-wider">hoje</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Post Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                      <ImageIcon size={24} />
                    </div>
                    <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">
                      Meta: 2/dia
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-800 mb-1">Feed Posts</h3>
                  <p className="text-sm text-slate-400 mb-6">Conteúdo denso e de valor.</p>
                  
                  <div className="flex items-end gap-2 mb-4">
                    <span className="text-4xl font-black text-slate-800">{contentMetrics.posts}</span>
                    <span className="text-lg font-medium text-slate-400 mb-1">/ 2</span>
                  </div>

                  <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${contentMetrics.posts >= 2 ? 'bg-purple-500' : 'bg-purple-400'}`} 
                      style={{ width: `${Math.min((contentMetrics.posts / 2) * 100, 100)}%` }}
                    />
                  </div>
                  
                  <button
                    onClick={handleAddPost}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
                  >
                    <PlusCircle size={18} /> Postar (+50 pts)
                  </button>
                </div>
              </div>

              {/* Stories Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-pink-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-pink-100 text-pink-600 rounded-xl">
                      <Video size={24} />
                    </div>
                    <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">
                      Meta: 5/dia
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-800 mb-1">Stories</h3>
                  <p className="text-sm text-slate-400 mb-6">Bastidores e conexão rápida.</p>
                  
                  <div className="flex items-end gap-2 mb-4">
                    <span className="text-4xl font-black text-slate-800">{contentMetrics.stories}</span>
                    <span className="text-lg font-medium text-slate-400 mb-1">/ 5</span>
                  </div>

                   <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${contentMetrics.stories >= 5 ? 'bg-pink-500' : 'bg-pink-400'}`} 
                      style={{ width: `${Math.min((contentMetrics.stories / 5) * 100, 100)}%` }}
                    />
                  </div>
                  
                  <button
                    onClick={handleAddStory}
                    className="w-full py-3 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20"
                  >
                    <PlusCircle size={18} /> Story (+10 pts)
                  </button>
                </div>
              </div>
            </div>

            {/* Daily Quote/Motivation based on content */}
            <div className="mt-8 p-6 bg-slate-900 rounded-2xl text-center">
              <h4 className="text-white font-bold text-lg mb-2">
                {contentMetrics.posts >= 2 && contentMetrics.stories >= 5 
                  ? "🔥 MODO MONSTRO ATIVADO! Você destruiu as metas de hoje."
                  : "Não vá dormir sem bater a meta. O algoritmo não perdoa."}
              </h4>
              <p className="text-slate-400 text-sm">
                 Seu progresso diário reseta automaticamente à meia-noite.
              </p>
            </div>
          </div>
        )}

        {/* --- VIEW: RESULTS --- */}
        {currentView === 'results' && (
           <div className="max-w-4xl mx-auto">
             <div className="mb-8">
               <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                 <BarChart2 className="text-indigo-600" /> Resultados Gerais
               </h2>
               <p className="text-slate-500 mt-1">Acompanhe sua evolução diária e pontuação.</p>
             </div>

             {/* Chart Area */}
             <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8">
                <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2">
                  <TrendingUp size={18} /> Pontuação (Últimos 7 Dias)
                </h3>
                
                <div className="h-64 flex items-end justify-between gap-2 sm:gap-4">
                   {historyData.map((day, index) => {
                     const heightPercent = maxScore > 0 ? (day.score / maxScore) * 100 : 0;
                     return (
                       <div key={index} className="flex-1 flex flex-col items-center group relative">
                          <div className="text-xs font-bold text-slate-600 mb-2 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-200 px-2 py-1 rounded">
                            {day.score} pts
                          </div>
                          <div className="w-full bg-slate-100 rounded-t-lg relative overflow-hidden h-full flex items-end">
                             <div 
                                className={`w-full transition-all duration-1000 ${day.score > 0 ? 'bg-indigo-500' : 'bg-transparent'}`}
                                style={{ height: `${heightPercent}%` }}
                             />
                          </div>
                          <span className="text-[10px] sm:text-xs font-medium text-slate-400 mt-3">{day.displayDate}</span>
                       </div>
                     );
                   })}
                </div>
             </div>

             {/* History Table */}
             <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
                  <Calendar size={16} className="text-slate-400" />
                  <h3 className="font-bold text-slate-700 text-sm uppercase">Histórico Detalhado</h3>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm text-slate-600">
                     <thead className="text-xs text-slate-400 uppercase font-bold border-b border-slate-100">
                       <tr>
                         <th className="px-6 py-4 font-bold">Data</th>
                         <th className="px-6 py-4 text-center">Posts (50pts)</th>
                         <th className="px-6 py-4 text-center">Stories (10pts)</th>
                         <th className="px-6 py-4 text-center">Ações (5pts)</th>
                         <th className="px-6 py-4 text-right">Pontuação Total</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                       {historyData.map((day, index) => (
                         <tr key={index} className="hover:bg-slate-50">
                           <td className="px-6 py-4 font-medium text-slate-800">{day.displayDate}</td>
                           <td className="px-6 py-4 text-center">{day.posts}</td>
                           <td className="px-6 py-4 text-center">{day.stories}</td>
                           <td className="px-6 py-4 text-center">{day.actions}</td>
                           <td className="px-6 py-4 text-right font-bold text-indigo-600">{day.score}</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>
             </div>
           </div>
        )}

        {/* --- VIEW: TABLE --- */}
        {currentView === 'table' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Table className="text-indigo-600" /> Base de Leads
              </h2>
              <span className="bg-slate-200 text-slate-700 px-3 py-1 rounded-full text-sm font-bold">
                Total: {leads.length}
              </span>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-900 uppercase text-xs font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Lead / Contato</th>
                      <th className="px-6 py-4">Objetivo</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-center">Score</th>
                      <th className="px-6 py-4">Último Contato</th>
                      <th className="px-6 py-4">Próxima Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allLeadsSorted.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                          Nenhum lead cadastrado.
                        </td>
                      </tr>
                    ) : (
                      allLeadsSorted.map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">
                            <div className="text-base font-bold mb-1">{lead.name}</div>
                            <div className="flex flex-wrap gap-2">
                              <a 
                                href={`https://instagram.com/${lead.instagram.replace('@', '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-pink-50 text-pink-700 border border-pink-100 hover:bg-pink-100 transition-colors text-xs font-semibold"
                              >
                                <Instagram size={12} /> Instagram
                              </a>
                              {lead.phone && (
                                <a 
                                  href={getWhatsappLink(lead.phone)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 transition-colors text-xs font-semibold"
                                >
                                  <Phone size={12} /> WhatsApp
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {getObjectiveIcon(lead.objective)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold border ${STATUS_COLORS[lead.status]}`}>
                              {STATUS_LABELS[lead.status]}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`font-bold ${
                              (lead.score || 0) >= 70 ? 'text-rose-500' : (lead.score || 0) >= 30 ? 'text-amber-500' : 'text-slate-400'
                            }`}>
                              {lead.score || 0}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                             {new Date(lead.lastContactDate).toLocaleDateString('pt-BR')}
                          </td>
                          <td className="px-6 py-4">
                             {new Date(lead.nextActionDate).toLocaleDateString('pt-BR')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;