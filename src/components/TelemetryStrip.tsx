import React from 'react';
import {
  formatValue,
  VARIABLE_ORDER,
  VARIABLES,
  variableStatus,
} from '../sim/compressor';
import type { ComponentId, Sample, VariableKey } from '../types';

interface TelemetryStripProps {
  sample: Sample;
  selectedVariable: VariableKey;
  onSelectVariable: (key: VariableKey) => void;
  onFocusComponent: (id: ComponentId) => void;
}

export const TelemetryStrip: React.FC<TelemetryStripProps> = ({
  sample,
  selectedVariable,
  onSelectVariable,
  onFocusComponent,
}) => {
  return (
    <section>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Grandezas monitoradas (6 variáveis de escopo)
        </h2>
        <span className="text-[11px] text-subtle">
          Clique em uma variável para detalhar a curva temporal e localizar o sensor · {sample.time}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {VARIABLE_ORDER.map((key) => {
          const meta = VARIABLES[key];
          const val = sample[key];
          const st = variableStatus(key, val);
          const selected = selectedVariable === key;

          const statusStyles =
            st === 'anomalia'
              ? {
                  dot: 'bg-crit',
                  border: selected
                    ? 'border-crit ring-2 ring-crit/20'
                    : 'border-crit/45 bg-crit-soft/25',
                  valueText: 'text-crit',
                }
              : st === 'atencao'
                ? {
                    dot: 'bg-warn',
                    border: selected
                      ? 'border-warn ring-2 ring-warn/20'
                      : 'border-warn/45 bg-warn-soft/25',
                    valueText: 'text-warn',
                  }
                : {
                    dot: 'bg-ok',
                    border: selected
                      ? 'border-accent ring-2 ring-accent/15'
                      : 'border-line hover:border-ink-2/35',
                    valueText: 'text-ink',
                  };

          const limitSymbol = meta.direction === 'high' ? '>' : '<';

          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                onSelectVariable(key);
                onFocusComponent(meta.component);
              }}
              className={`bg-surface rounded-xl p-3.5 border text-left transition-all ${statusStyles.border}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-muted">{meta.tag}</span>
                <span className={`w-2 h-2 rounded-full ${statusStyles.dot}`} />
              </div>

              <div className="text-xs font-medium text-ink-2 mt-1 truncate" title={meta.label}>
                {meta.short}
              </div>

              <div className="mt-2 flex items-baseline gap-1">
                <span
                  className={`text-2xl font-semibold tracking-tight font-mono num ${statusStyles.valueText}`}
                >
                  {formatValue(key, val)}
                </span>
                <span className="text-xs text-muted font-mono">{meta.unit}</span>
              </div>

              <div className="mt-2 pt-2 border-t border-line-soft flex items-center justify-between text-[10px] text-subtle font-mono num">
                <span>Nom: {formatValue(key, meta.nominal)}</span>
                <span>
                  Lim: {limitSymbol}
                  {formatValue(key, meta.warn)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
