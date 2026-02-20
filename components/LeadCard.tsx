import React from 'react';
import { Instagram, MessageCircle, XCircle, Clock, Flame } from 'lucide-react';
import { Lead, LeadStatus, STATUS_COLORS, STATUS_LABELS } from '../types';

interface LeadCardProps {
  lead: Lead;
  onAdvance: (lead: Lead) => void;
  onResponse: (lead: Lead) => void;
}

export const LeadCard: React.FC<LeadCardProps> = ({ lead, onAdvance, onResponse }) => {
  const isLost = lead.status === LeadStatus.LOST;
  const isConversing = lead.status === LeadStatus.CONVERSING;
  const score = lead.score || 0;

  // Calculate days waiting relative to today for display purposes
  const getDaysWaiting = () => {
    const lastContact = new Date(lead.lastContactDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - lastContact.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays;
  };

  const getButtonConfig = () => {
    switch (lead.status) {
      case LeadStatus.INPUT:
        return { text: 'Ignorou (+3 Dias)', color: 'bg-yellow-500 hover:bg-yellow-600', sub: 'Avançar para Vácuo 1' };
      case LeadStatus.VACUUM_1:
        return { text: 'Ignorou (+7 Dias)', color: 'bg-orange-500 hover:bg-orange-600', sub: 'Avançar para Vácuo 2' };
      case LeadStatus.VACUUM_2:
        return { text: 'Ignorou (+7 Dias)', color: 'bg-red-500 hover:bg-red-600', sub: 'Avançar para Última Tentativa' };
      case LeadStatus.LAST_ATTEMPT:
        return { text: 'Ignorou Total (Perda)', color: 'bg-slate-600 hover:bg-slate-700', sub: 'Arquivar Lead' };
      default:
        return { text: 'Avançar', color: 'bg-gray-500', sub: '' };
    }
  };

  const getScoreColor = (s: number) => {
    if (s >= 70) return 'text-rose-500 bg-rose-50 border-rose-100';
    if (s >= 30) return 'text-amber-500 bg-amber-50 border-amber-100';
    return 'text-slate-400 bg-slate-50 border-slate-100';
  };

  const btnConfig = getButtonConfig();
  const daysWaiting = getDaysWaiting();
  const scoreColorClass = getScoreColor(score);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-200 relative">
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              {lead.name}
            </h3>
            <a 
              href={`https://instagram.com/${lead.instagram.replace('@', '')}`} 
              target="_blank" 
              rel="noreferrer"
              className="text-indigo-600 text-sm font-medium flex items-center gap-1 hover:underline mt-1"
            >
              <Instagram size={14} /> {lead.instagram}
            </a>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[lead.status]}`}>
              {STATUS_LABELS[lead.status]}
            </span>
            
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-bold ${scoreColorClass}`}>
              <Flame size={12} className={score >= 70 ? 'fill-current' : ''} />
              <span>Score: {score}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6 bg-slate-50 p-2 rounded-lg">
          <Clock size={16} />
          <span>Esperando há <strong>{daysWaiting} dias</strong> desde o último contato.</span>
        </div>

        {/* Action Area */}
        {!isLost && !isConversing && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => onResponse(lead)}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors group"
            >
              <div className="flex items-center gap-2 font-bold">
                <MessageCircle size={18} /> Respondeu!
              </div>
              <span className="text-[10px] opacity-90 mt-1">Mover para Conversa (+50 pts)</span>
            </button>

            <button
              onClick={() => onAdvance(lead)}
              className={`flex flex-col items-center justify-center p-3 rounded-lg text-white transition-colors ${btnConfig.color}`}
            >
              <div className="flex items-center gap-2 font-bold">
                <XCircle size={18} /> {btnConfig.text}
              </div>
              <span className="text-[10px] opacity-90 mt-1">{btnConfig.sub} (-5 pts)</span>
            </button>
          </div>
        )}

        {isConversing && (
           <div className="text-center p-3 bg-emerald-50 text-emerald-700 rounded-lg font-medium border border-emerald-100">
              Lead em conversação ativa. Próximo passo: Fechamento.
           </div>
        )}

        {isLost && (
           <div className="text-center p-3 bg-slate-100 text-slate-500 rounded-lg font-medium">
              Lead arquivado como perda.
           </div>
        )}
      </div>
      
      {/* History Preview */}
      <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 text-xs text-slate-400 flex justify-between">
        <span>Próxima Ação: {new Date(lead.nextActionDate).toLocaleDateString('pt-BR')}</span>
        <span>Histórico: {lead.history.length} interações</span>
      </div>
    </div>
  );
};