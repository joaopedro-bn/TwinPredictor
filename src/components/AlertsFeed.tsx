import React from 'react';
import type { MaintenanceAlert } from '../types';
import { Bell, AlertTriangle, AlertOctagon, CheckCircle2, Wrench, Download, ExternalLink } from 'lucide-react';

interface AlertsFeedProps {
  alerts: MaintenanceAlert[];
  onAcknowledge: (id: string) => void;
  onClear: () => void;
}

export const AlertsFeed: React.FC<AlertsFeedProps> = ({ alerts, onAcknowledge, onClear }) => {
  const exportCsv = () => {
    if (alerts.length === 0) return;
    const headers = ['ID', 'Horário', 'Nível', 'Título', 'Variável', 'Valor Medido', 'Linha Base', 'Hipótese Causa Raiz', 'Ação Recomendada'];
    const rows = alerts.map(a => [
      a.id,
      a.timestamp,
      a.level,
      `"${a.title}"`,
      `"${a.variable}"`,
      `"${a.measuredValue}"`,
      `"${a.baselineValue}"`,
      `"${a.rootCauseHypothesis}"`,
      `"${a.recommendedAction}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TwinPredictor_Alertas_Valgroup_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-800 text-cyan-400">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Histórico de Alertas Preditivos
              </h3>
              <p className="text-[11px] text-slate-400">
                Eventos gerados pelo Isolation Forest para apoio à decisão da equipe humana
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {alerts.length > 0 && (
              <button
                onClick={exportCsv}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs flex items-center gap-1 transition"
                title="Exportar registros de alerta para auditoria técnica"
              >
                <Download className="h-3 w-3" />
                <span className="hidden sm:inline">CSV</span>
              </button>
            )}
            <button
              onClick={onClear}
              className="text-xs text-slate-500 hover:text-slate-300 transition"
            >
              Limpar
            </button>
          </div>
        </div>

        {/* Alerts List */}
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {alerts.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-1.5">
              <CheckCircle2 className="h-6 w-6 text-emerald-500/70" />
              <span className="font-medium text-slate-400">Nenhum alerta pendente no momento</span>
              <span className="text-[11px] text-slate-600">
                O compressor está operando dentro dos parâmetros estipulados pela engenharia.
              </span>
            </div>
          ) : (
            alerts.map((alert) => {
              const isAnomaly = alert.level === 'ANOMALIA';

              return (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border transition-all ${
                    alert.acknowledged
                      ? 'bg-slate-950/40 border-slate-800/80 opacity-60'
                      : isAnomaly
                      ? 'bg-rose-950/20 border-rose-800/50 hover:border-rose-700/80'
                      : 'bg-amber-950/20 border-amber-800/50 hover:border-amber-700/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isAnomaly ? (
                        <AlertOctagon className="h-4 w-4 text-rose-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                      )}
                      <div>
                        <span className="text-xs font-bold text-slate-200">
                          {alert.title}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span>{alert.timestamp}</span>
                          <span>&bull;</span>
                          <span>Variável: <strong className="text-slate-300">{alert.variable}</strong></span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase border ${
                        isAnomaly
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {alert.level}
                    </span>
                  </div>

                  {/* Measurements comparison */}
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] bg-slate-950/80 p-2 rounded border border-slate-800/80">
                    <div>
                      <span className="text-slate-500 text-[10px]">Valor Medido:</span>
                      <p className="font-mono font-bold text-slate-200">{alert.measuredValue}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px]">Padrão Nominal:</span>
                      <p className="font-mono text-slate-400">{alert.baselineValue}</p>
                    </div>
                  </div>

                  {/* Root cause & action */}
                  <div className="mt-2 space-y-1 text-[11px]">
                    <p className="text-slate-400">
                      <strong className="text-slate-300">Hipótese Física:</strong> {alert.rootCauseHypothesis}
                    </p>
                    <p className="text-cyan-300/90 flex items-start gap-1">
                      <Wrench className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cyan-400" />
                      <span><strong>Recomendação Técnica:</strong> {alert.recommendedAction}</span>
                    </p>
                  </div>

                  {!alert.acknowledged && (
                    <div className="mt-2 pt-2 border-t border-slate-800/60 flex justify-end">
                      <button
                        onClick={() => onAcknowledge(alert.id)}
                        className="text-[11px] px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-medium transition"
                      >
                        Reconhecer Alerta (Técnico Valgroup)
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-3 pt-2 text-[10px] text-slate-500 flex items-center justify-between border-t border-slate-800/60">
        <span>Total de alertas registrados: {alerts.length}</span>
        <span className="text-cyan-400 hover:underline cursor-pointer flex items-center gap-0.5">
          Ver Procedimento de Parada ISO 13374 <ExternalLink className="h-2.5 w-2.5" />
        </span>
      </div>
    </div>
  );
};
