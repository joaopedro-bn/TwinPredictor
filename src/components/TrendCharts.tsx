import React, { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatValue, VARIABLES } from '../sim/compressor';
import type { DetectorModel } from '../sim/model';
import type { Sample, VariableKey } from '../types';

interface TrendChartsProps {
  history: Sample[];
  selectedVariable: VariableKey;
  model: DetectorModel;
}

export const TrendCharts: React.FC<TrendChartsProps> = ({
  history,
  selectedVariable,
  model,
}) => {
  const [rightMode, setRightMode] = useState<'iforest' | 'health'>('iforest');
  const meta = VARIABLES[selectedVariable];

  // Domínio Y estável que inclui nominal, atenção, crítico e valores observados
  const values = history.map((h) => h[selectedVariable]);
  const rawMin = Math.min(...values, meta.nominal, meta.warn, meta.crit);
  const rawMax = Math.max(...values, meta.nominal, meta.warn, meta.crit);
  const pad = Math.max((rawMax - rawMin) * 0.14, 0.5);
  const yMin = Number((rawMin - pad).toFixed(1));
  const yMax = Number((rawMax + pad).toFixed(1));

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Gráfico 1: Série temporal da grandeza selecionada */}
      <div className="lg:col-span-7 bg-surface border border-line rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-ink">{meta.label}</h3>
              <span className="font-mono text-[11px] text-muted px-1.5 py-0.5 rounded bg-page border border-line">
                {meta.tag}
              </span>
            </div>
            <p className="text-xs text-muted">{meta.sensor}</p>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-accent inline-block" />
              Leitura ({meta.unit})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0 border-t border-dashed border-warn inline-block" />
              Atenção ({formatValue(selectedVariable, meta.warn)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0 border-t border-dashed border-crit inline-block" />
              Crítico ({formatValue(selectedVariable, meta.crit)})
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid stroke="#e9edf1" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: '#66737f', fontFamily: 'IBM Plex Mono' }}
                tickLine={false}
                axisLine={{ stroke: '#dde3e9' }}
                minTickGap={28}
              />
              <YAxis
                domain={[yMin, yMax]}
                tick={{ fontSize: 11, fill: '#66737f', fontFamily: 'IBM Plex Mono' }}
                tickLine={false}
                axisLine={false}
                width={52}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#dde3e9',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(23, 33, 43, 0.08)',
                }}
                labelStyle={{ color: '#66737f', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
                formatter={(val) => [
                  `${formatValue(selectedVariable, Number(val))} ${meta.unit}`,
                  meta.short,
                ]}
              />
              <ReferenceLine y={meta.nominal} stroke="#96a1ac" strokeDasharray="2 3" />
              <ReferenceLine y={meta.warn} stroke="#b8770c" strokeDasharray="4 4" />
              <ReferenceLine y={meta.crit} stroke="#c4362c" strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey={selectedVariable}
                stroke="#1e6fa8"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#1e6fa8' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico 2: Resposta do modelo preditivo */}
      <div className="lg:col-span-5 bg-surface border border-line rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-ink">
              {rightMode === 'iforest' ? 'Escore Isolation Forest' : 'Evolução do Health Score'}
            </h3>
            <p className="text-xs text-muted">
              {rightMode === 'iforest'
                ? 'Isolamento multivariado nas 6 grandezas (0 → 1)'
                : 'Síntese global da condição estimada (0 → 100)'}
            </p>
          </div>

          <div className="flex items-center bg-page p-0.5 rounded-md border border-line text-[11px] font-medium shrink-0">
            <button
              type="button"
              onClick={() => setRightMode('iforest')}
              className={`px-2 py-1 rounded transition-colors ${
                rightMode === 'iforest'
                  ? 'bg-surface text-ink font-semibold shadow-2xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Anomalia
            </button>
            <button
              type="button"
              onClick={() => setRightMode('health')}
              className={`px-2 py-1 rounded transition-colors ${
                rightMode === 'health'
                  ? 'bg-surface text-ink font-semibold shadow-2xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Health Score
            </button>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {rightMode === 'iforest' ? (
              <LineChart data={history} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#e9edf1" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 11, fill: '#66737f', fontFamily: 'IBM Plex Mono' }}
                  tickLine={false}
                  axisLine={{ stroke: '#dde3e9' }}
                  minTickGap={28}
                />
                <YAxis
                  domain={[0.3, 0.85]}
                  tick={{ fontSize: 11, fill: '#66737f', fontFamily: 'IBM Plex Mono' }}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dde3e9',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(23, 33, 43, 0.08)',
                  }}
                  labelStyle={{ color: '#66737f', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
                  formatter={(val) => [
                    Number(val).toFixed(3).replace('.', ','),
                    'Escore s(x)',
                  ]}
                />
                <ReferenceLine y={model.baseline} stroke="#96a1ac" strokeDasharray="2 3" />
                <ReferenceLine y={model.warnAt} stroke="#b8770c" strokeDasharray="4 4" />
                <ReferenceLine y={model.anomalyAt} stroke="#c4362c" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="anomalyScore"
                  stroke="#17212b"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#17212b' }}
                  isAnimationActive={false}
                />
              </LineChart>
            ) : (
              <LineChart data={history} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#e9edf1" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 11, fill: '#66737f', fontFamily: 'IBM Plex Mono' }}
                  tickLine={false}
                  axisLine={{ stroke: '#dde3e9' }}
                  minTickGap={28}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#66737f', fontFamily: 'IBM Plex Mono' }}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dde3e9',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(23, 33, 43, 0.08)',
                  }}
                  labelStyle={{ color: '#66737f', fontFamily: 'IBM Plex Mono', fontSize: '11px' }}
                  formatter={(val) => [`${val} / 100`, 'Health Score']}
                />
                <ReferenceLine y={85} stroke="#b8770c" strokeDasharray="4 4" />
                <ReferenceLine y={70} stroke="#c4362c" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="healthScore"
                  stroke="#2f8a55"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#2f8a55' }}
                  isAnimationActive={false}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
};
