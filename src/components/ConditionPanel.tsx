import React from 'react';
import { Focus, Trash2 } from 'lucide-react';
import { COMPONENTS } from '../sim/components';
import { VARIABLE_ORDER, VARIABLES } from '../sim/compressor';
import { diagnose, type DetectorModel } from '../sim/model';
import type { Alert, ComponentId, Condition, Sample } from '../types';

interface ConditionPanelProps {
  sample: Sample;
  model: DetectorModel;
  alerts: Alert[];
  onClearAlerts: () => void;
  onFocusComponent: (id: ComponentId | null) => void;
}

const STATUS_META: Record<
  Condition,
  { label: string; bar: string; pill: string; border: string; summary: string }
> = {
  normal: {
    label: 'Normal',
    bar: 'bg-ok',
    pill: 'bg-ok-soft text-ok border-ok/25',
    border: 'border-line',
    summary: 'Variáveis acopladas dentro do envelope operacional esperado.',
  },
  atencao: {
    label: 'Atenção',
    bar: 'bg-warn',
    pill: 'bg-warn-soft text-warn border-warn/30',
    border: 'border-warn/40',
    summary: 'Desvio incipiente detectado em relação ao regime nominal.',
  },
  anomalia: {
    label: 'Anomalia',
    bar: 'bg-crit',
    pill: 'bg-crit-soft text-crit border-crit/35',
    border: 'border-crit/45',
    summary: 'Observação isolada pelo modelo fora do padrão normal de operação.',
  },
};

export const ConditionPanel: React.FC<ConditionPanelProps> = ({
  sample,
  model,
  alerts,
  onClearAlerts,
  onFocusComponent,
}) => {
  const st = STATUS_META[sample.condition];
  const hypothesis = sample.condition !== 'normal' ? diagnose(sample) : null;

  // Escala visual do escore do Isolation Forest (0,30 .. 0,85 mapeado em 0..100%)
  const minS = 0.3;
  const maxS = 0.85;
  const toPct = (v: number) => Math.max(0, Math.min(100, ((v - minS) / (maxS - minS)) * 100));

  const scorePct = toPct(sample.anomalyScore);
  const warnPct = toPct(model.warnAt);
  const anomPct = toPct(model.anomalyAt);

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Bloco 1: Health Score + Isolation Forest */}
      <section className={`bg-surface border ${st.border} rounded-xl p-4 transition-colors`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Condição estimada
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-semibold tracking-tight text-ink font-mono num">
                {sample.healthScore}
              </span>
              <span className="text-xs text-muted font-mono">/ 100 · Health Score</span>
            </div>
          </div>

          <span className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${st.pill}`}>
            {st.label}
          </span>
        </div>

        {/* Barra do Health Score */}
        <div className="mt-3 h-2 w-full bg-page rounded-full overflow-hidden border border-line-soft">
          <div
            className={`h-full transition-all duration-300 ${st.bar}`}
            style={{ width: `${sample.healthScore}%` }}
          />
        </div>
        <p className="text-[11px] text-muted mt-2 leading-relaxed">
          {st.summary} Indicador sintético próprio (não representa probabilidade de falha ou vida útil restante).
        </p>

        {/* Escore Isolation Forest */}
        <div className="mt-4 pt-3.5 border-t border-line-soft">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink-2">Escore Isolation Forest</span>
            <span className="font-mono font-semibold text-ink num">
              {sample.anomalyScore.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="relative mt-2 h-2.5 bg-page rounded-full border border-line-soft overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                sample.condition === 'anomalia'
                  ? 'bg-crit'
                  : sample.condition === 'atencao'
                    ? 'bg-warn'
                    : 'bg-accent'
              }`}
              style={{ width: `${scorePct}%` }}
            />
            {/* Marcadores de limiar */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-warn"
              style={{ left: `${warnPct}%` }}
              title={`Limiar de atenção: ${model.warnAt.toFixed(2)}`}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-crit"
              style={{ left: `${anomPct}%` }}
              title={`Limiar de anomalia: ${model.anomalyAt.toFixed(2)}`}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-subtle mt-1 font-mono">
            <span>Normal (~{model.baseline.toFixed(2).replace('.', ',')})</span>
            <span>Atenção ({model.warnAt.toFixed(2).replace('.', ',')})</span>
            <span>Anomalia ({model.anomalyAt.toFixed(2).replace('.', ',')})</span>
          </div>

          {/* Desvio padronizado das 6 variáveis */}
          <div className="mt-3 space-y-1.5">
            <span className="text-[11px] text-muted">
              Desvio em relação ao perfil nominal (|z| por variável):
            </span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-0.5">
              {VARIABLE_ORDER.map((k) => {
                const z = Math.abs(sample.deviations[k]);
                const barW = Math.min(100, (z / 5) * 100);
                const barColor = z >= 3.5 ? 'bg-crit' : z >= 2.2 ? 'bg-warn' : 'bg-ink-2/40';
                return (
                  <div key={k} className="flex items-center gap-2 text-[11px]">
                    <span className="text-muted truncate w-20">{VARIABLES[k].short}</span>
                    <div className="flex-1 h-1.5 bg-page rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${barW}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-muted w-7 text-right num">
                      {z.toFixed(1).replace('.', ',')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bloco 2: Diagnóstico complementar e histórico de alertas */}
      <section className="bg-surface border border-line rounded-xl p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Apoio à decisão · Manutenção
            </h3>
            <span className="text-[10px] font-mono text-subtle">Somente leitura</span>
          </div>

          {/* Hipótese ativa */}
          {hypothesis ? (
            <div
              className={`mt-2.5 rounded-lg p-3 border ${
                sample.condition === 'anomalia'
                  ? 'bg-crit-soft/60 border-crit/30'
                  : 'bg-warn-soft/65 border-warn/30'
              }`}
            >
              <div className="text-xs font-semibold text-ink">{hypothesis.title}</div>
              <p className="text-xs text-ink-2 mt-1 leading-relaxed">{hypothesis.detail}</p>
              <div className="mt-2 pt-2 border-t border-black/8 text-xs text-ink">
                <span className="font-semibold">Orientação ao técnico: </span>
                {hypothesis.action}
              </div>
              {hypothesis.component && (
                <button
                  type="button"
                  onClick={() => onFocusComponent(hypothesis.component)}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-accent hover:underline"
                >
                  <Focus className="w-3.5 h-3.5" />
                  <span>Inspecionar {COMPONENTS[hypothesis.component].name.toLowerCase()} em 3D</span>
                </button>
              )}
            </div>
          ) : (
            <div className="mt-2.5 rounded-lg p-3 bg-page/70 border border-line-soft text-xs text-muted leading-relaxed">
              Sem desvios ativos. O Isolation Forest monitora continuamente as 6 grandezas sem intervir nas malhas de proteção locais do compressor.
            </div>
          )}
        </div>

        {/* Histórico compacto */}
        <div className="mt-3 pt-3 border-t border-line-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-muted">
              Histórico da sessão ({alerts.length})
            </span>
            {alerts.length > 0 && (
              <button
                type="button"
                onClick={onClearAlerts}
                className="text-[11px] text-muted hover:text-ink inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Limpar</span>
              </button>
            )}
          </div>

          {alerts.length === 0 ? (
            <p className="text-[11px] text-subtle py-1">
              Nenhum alerta registrado nesta janela. Selecione um cenário de degradação acima para testar a detecção.
            </p>
          ) : (
            <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {alerts.slice(0, 8).map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => a.component && onFocusComponent(a.component)}
                    className="w-full text-left px-2.5 py-1.5 rounded-md bg-page/70 hover:bg-page border border-line-soft flex items-center justify-between gap-2 text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          a.level === 'anomalia' ? 'bg-crit' : 'bg-warn'
                        }`}
                      />
                      <span className="text-ink font-medium truncate">{a.title}</span>
                    </div>
                    <span className="font-mono text-[10px] text-muted shrink-0 num">{a.time}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
