import React from 'react';
import type { TelemetryReading } from '../types';
import { HeartPulse, AlertTriangle, CheckCircle2, AlertOctagon, BrainCircuit, Activity } from 'lucide-react';

interface HealthScoreCardProps {
  reading: TelemetryReading;
}

export const HealthScoreCard: React.FC<HealthScoreCardProps> = ({ reading }) => {
  const { healthScore, conditionLevel, anomalyScore, contributingFactors } = reading;

  // Cor do score
  const getScoreTheme = () => {
    if (healthScore >= 85) {
      return {
        stroke: '#10b981', // emerald-500
        text: 'text-emerald-400',
        badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
        label: 'Condição Operacional Ótima'
      };
    }
    if (healthScore >= 70) {
      return {
        stroke: '#f59e0b', // amber-500
        text: 'text-amber-400',
        badge: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
        label: 'Atenção: Desvio Comportamental'
      };
    }
    return {
      stroke: '#f43f5e', // rose-500
      text: 'text-rose-400',
      badge: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
      label: 'Anomalia Crítica Detectada'
    };
  };

  const theme = getScoreTheme();

  // SVG Circular Gauge calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between relative overflow-hidden">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-slate-800 text-cyan-400">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Health Score do Compressor
              </h3>
              <p className="text-[11px] text-slate-400">
                Indicador sintético próprio &bull; Condição global estimada
              </p>
            </div>
          </div>
          
          <div className={`px-2.5 py-1 rounded-md text-xs font-bold border flex items-center gap-1.5 ${theme.badge}`}>
            {conditionLevel === 'NORMAL' && <CheckCircle2 className="h-3.5 w-3.5" />}
            {conditionLevel === 'ATENÇÃO' && <AlertTriangle className="h-3.5 w-3.5" />}
            {conditionLevel === 'ANOMALIA' && <AlertOctagon className="h-3.5 w-3.5" />}
            <span>{conditionLevel}</span>
          </div>
        </div>

        {/* Center Radial Progress & Score */}
        <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
          <div className="relative flex items-center justify-center">
            <svg className="w-36 h-36 transform -rotate-90">
              {/* Background track */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="text-slate-800"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Progress track */}
              <circle
                cx="72"
                cy="72"
                r={radius}
                stroke={theme.stroke}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className={`text-3xl font-extrabold tracking-tight ${theme.text}`}>
                {healthScore}%
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400">
                Health Index
              </span>
            </div>
          </div>

          {/* AI Isolation Forest score details */}
          <div className="flex-1 space-y-2.5 max-w-xs">
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 flex items-center gap-1">
                  <BrainCircuit className="h-3.5 w-3.5 text-cyan-400" />
                  Isolation Forest Score
                </span>
                <span className={`font-mono font-bold ${anomalyScore < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {anomalyScore > 0 ? `+${anomalyScore.toFixed(2)}` : anomalyScore.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    anomalyScore < -0.15 ? 'bg-rose-500' : anomalyScore < 0.1 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.max(5, Math.min(100, ((anomalyScore + 1) / 1.6) * 100))}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {anomalyScore >= 0 ? 'Padrão multivariado dentro do cluster normal.' : 'Afastamento multivariado do comportamento nominal.'}
              </p>
            </div>

            {/* Contributing factors */}
            <div className="text-[11px]">
              <span className="text-slate-400 font-semibold block mb-1">
                Desvios Detectados:
              </span>
              {contributingFactors.length === 0 ? (
                <span className="text-emerald-400/90 text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Todas as 6 grandezas em equilíbrio físico
                </span>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {contributingFactors.map((factor, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30 text-[10px]">
                      {factor}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer warning as per document note */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-start gap-1.5 text-[10px] text-slate-500">
        <Activity className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
        <span>
          <strong>Nota de Escopo:</strong> O Health Score sintetiza a integridade operacional observada para apoio à decisão da equipe humana, sem substituir travas de emergência e sem atuar como probabilidade estocástica de vida útil restante (RUL).
        </span>
      </div>
    </div>
  );
};
