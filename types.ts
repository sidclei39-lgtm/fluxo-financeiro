export interface User {
  id: string;
  username: string;
  password?: string; // Only for local storage simulation
  name: string;
}

export enum LeadStatus {
  INPUT = 'INPUT',           // Stage 0: Pergunta Pretexto Efetuada
  VACUUM_1 = 'VACUUM_1',     // Stage 1: Vácuo 1 (3 dias depois)
  VACUUM_2 = 'VACUUM_2',     // Stage 2: Vácuo 2 (7 dias depois)
  LAST_ATTEMPT = 'LAST_ATTEMPT', // Última tentativa
  CONVERSING = 'CONVERSING', // Em Conversa (Ganho parcial)
  LOST = 'LOST'              // Perda/Desinteresse
}

export type LeadObjective = 'weight_loss' | 'muscle_gain' | 'reeducation';

export interface Interaction {
  date: string; // ISO string
  type: 'ADVANCE' | 'RESPONSE' | 'CREATE';
  note: string;
}

export interface ScoreHistory {
  date: string; // ISO string
  score: number;
  reason: string;
}

export interface Lead {
  id: string;
  name: string;
  instagram: string;
  phone?: string; // WhatsApp/Phone number
  objective?: LeadObjective; // New field
  status: LeadStatus;
  lastContactDate: string; // ISO string
  nextActionDate: string; // ISO string
  history: Interaction[];
  score: number; // Lead Score (0-100+)
  potential?: 'low' | 'medium' | 'high'; // Initial assessment
  scoreHistory: ScoreHistory[];
}

export interface DailyStats {
  date: string;
  posts: number;
  stories: number;
  actions: number;
  score: number;
}

export const STATUS_LABELS: Record<LeadStatus, string> = {
  [LeadStatus.INPUT]: 'Entrada (Aguardando)',
  [LeadStatus.VACUUM_1]: 'Vácuo 1 (Primeira Cobrança)',
  [LeadStatus.VACUUM_2]: 'Vácuo 2 (Segunda Cobrança)',
  [LeadStatus.LAST_ATTEMPT]: 'Última Tentativa',
  [LeadStatus.CONVERSING]: 'Em Conversa',
  [LeadStatus.LOST]: 'Perdido/Ignorado'
};

export const STATUS_COLORS: Record<LeadStatus, string> = {
  [LeadStatus.INPUT]: 'bg-blue-100 text-blue-800 border-blue-200',
  [LeadStatus.VACUUM_1]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [LeadStatus.VACUUM_2]: 'bg-orange-100 text-orange-800 border-orange-200',
  [LeadStatus.LAST_ATTEMPT]: 'bg-red-100 text-red-800 border-red-200',
  [LeadStatus.CONVERSING]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  [LeadStatus.LOST]: 'bg-gray-100 text-gray-800 border-gray-200',
};

export const OBJECTIVE_LABELS: Record<LeadObjective, { label: string; icon: string; color: string }> = {
  weight_loss: { label: 'Emagrecimento', icon: 'Scale', color: 'text-cyan-600 bg-cyan-50 border-cyan-100' },
  muscle_gain: { label: 'Hipertrofia', icon: 'Dumbbell', color: 'text-purple-600 bg-purple-50 border-purple-100' },
  reeducation: { label: 'Reeducação', icon: 'Apple', color: 'text-green-600 bg-green-50 border-green-100' }
};