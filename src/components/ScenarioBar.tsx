import React from 'react';
import { SCENARIO_ORDER, SCENARIOS } from '../sim/compressor';
import type { ScenarioId } from '../types';

interface ScenarioBarProps {
  scenario: ScenarioId;
  onSelectScenario: (id: ScenarioId) => void;
  severity: number;
  autoRamp: boolean;
  onAutoRampChange: (auto: boolean) => void;
  onSeverityChange: (value: number) => void;
}

const SHORT_LABELS: Record<ScenarioId, string> = {
  normal: 'Operação normal',
  valve: 'Válvula · 2º estágio',
  rider: 'Anéis / rider band',
  cooler: 'Cooler obstruído',
  filter: 'Filtro de admissão',
  drive: 'Acionamento',
  leak: 'Vazamento 40 bar',
};

export const ScenarioBar: React.FC<ScenarioBarProps> = ({
  scenario,
  onSelectScenario,
  severity,
  autoRamp,
  onAutoRampChange,
  onSeverityChange,
}) => {
  const active = SCENARIOS[scenario];
  const isFault = scenario !== 'normal';
  const pct = Math.round(severity * 100);

  return (
    <section className="bg-surface border border-line rounded-xl px-4 py-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Seleção rápida de cenário */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted mr-1">
              Cenário simulado
            </span>
            {SCENARIO_ORDER.map((id) => {
              const selected = id === scenario;
              const isNormal = id === 'normal';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectScenario(id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    selected
                      ? isNormal
                        ? 'bg-ink text-white border-ink'
                        : 'bg-accent text-white border-accent'
                      : 'bg-page/70 text-ink-2 border-line hover:bg-page hover:text-ink'
                  }`}
                >
                  {SHORT_LABELS[id]}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted leading-relaxed">
            <span className="font-medium text-ink-2">{active.name}:</span> {active.description}{' '}
            <span className="text-subtle">({active.expected})</span>
          </p>
        </div>

        {/* Controle de progressão/severidade */}
        {isFault && (
          <div className="flex items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 lg:border-l border-line-soft lg:pl-4 shrink-0">
            <div className="flex flex-col gap-1 w-48">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted font-medium">Degradação</span>
                <span className="font-mono font-semibold text-ink num">{pct}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={pct}
                onChange={(e) => {
                  onAutoRampChange(false);
                  onSeverityChange(Number(e.target.value) / 100);
                }}
                aria-label="Intensidade da degradação"
                className="w-full h-1.5 accent-accent bg-line rounded-lg cursor-pointer"
              />
            </div>
            <button
              type="button"
              onClick={() => onAutoRampChange(!autoRamp)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                autoRamp
                  ? 'bg-accent-soft text-accent border-accent/30'
                  : 'bg-page text-muted border-line hover:text-ink'
              }`}
              title="Evolui automaticamente de 0% até 100% para demonstrar a transição Normal → Atenção → Anomalia"
            >
              {autoRamp ? 'Rampa ativa' : 'Manual'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
