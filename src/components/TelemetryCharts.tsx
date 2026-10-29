import React, { useState } from 'react';
import type { TelemetryReading } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine
} from 'recharts';
import { Activity, Thermometer, Gauge, Zap, BrainCircuit } from 'lucide-react';

interface TelemetryChartsProps {
  history: TelemetryReading[];
}

export const TelemetryCharts: React.FC<TelemetryChartsProps> = ({ history }) => {
  const [chartView, setChartView] = useState<'pressure-flow' | 'temp-vib' | 'electrical' | 'health-ai'>('pressure-flow');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg">
      {/* Chart Selector and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Activity className="h-4 w-4 text-cyan-400" />
            Tendências Históricas & Telemetria em Tempo Real
          </h3>
          <p className="text-xs text-slate-400">
            Acompanhamento contínuo das grandezas com marcação de anomalias detectadas pelo Isolation Forest
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setChartView('pressure-flow')}
            className={`px-2.5 py-1 rounded-md transition flex items-center gap-1.5 ${
              chartView === 'pressure-flow'
                ? 'bg-cyan-600 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Gauge className="h-3 w-3" />
            Pressão & Vazão
          </button>
          <button
            onClick={() => setChartView('temp-vib')}
            className={`px-2.5 py-1 rounded-md transition flex items-center gap-1.5 ${
              chartView === 'temp-vib'
                ? 'bg-cyan-600 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Thermometer className="h-3 w-3" />
            Temp. & Vibração
          </button>
          <button
            onClick={() => setChartView('electrical')}
            className={`px-2.5 py-1 rounded-md transition flex items-center gap-1.5 ${
              chartView === 'electrical'
                ? 'bg-cyan-600 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="h-3 w-3" />
            Potência & Corrente
          </button>
          <button
            onClick={() => setChartView('health-ai')}
            className={`px-2.5 py-1 rounded-md transition flex items-center gap-1.5 ${
              chartView === 'health-ai'
                ? 'bg-cyan-600 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BrainCircuit className="h-3 w-3" />
            Health & Anomaly Score
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartView === 'pressure-flow' ? (
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" stroke="#38bdf8" domain={[4, 9]} tick={{ fontSize: 10 }} unit=" bar" />
              <YAxis yAxisId="right" orientation="right" stroke="#34d399" domain={[6, 18]} tick={{ fontSize: 10 }} unit=" m³/m" />
              <Tooltip
                contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <ReferenceLine y={7.2} yAxisId="left" stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Min Pressão', fill: '#f59e0b', fontSize: 10 }} />
              <Line yAxisId="left" type="monotone" dataKey="pressure" name="Pressão de Linha (bar)" stroke="#38bdf8" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="flowRate" name="Vazão de Ar (m³/min)" stroke="#34d399" strokeWidth={2} dot={false} />
            </LineChart>
          ) : chartView === 'temp-vib' ? (
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" stroke="#f43f5e" domain={[65, 115]} tick={{ fontSize: 10 }} unit=" °C" />
              <YAxis yAxisId="right" orientation="right" stroke="#eab308" domain={[0, 7]} tick={{ fontSize: 10 }} unit=" mm/s" />
              <Tooltip
                contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <ReferenceLine y={92} yAxisId="left" stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Max Temp 92°C', fill: '#f43f5e', fontSize: 10 }} />
              <ReferenceLine y={4.0} yAxisId="right" stroke="#eab308" strokeDasharray="3 3" label={{ value: 'ISO 17359 (4.0 mm/s)', fill: '#eab308', fontSize: 10 }} />
              <Line yAxisId="left" type="monotone" dataKey="temperature" name="Temp. Descarga (°C)" stroke="#f43f5e" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="vibration" name="Vibração RMS (mm/s)" stroke="#eab308" strokeWidth={2} dot={false} />
            </LineChart>
          ) : chartView === 'electrical' ? (
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" stroke="#818cf8" domain={[30, 75]} tick={{ fontSize: 10 }} unit=" kW" />
              <YAxis yAxisId="right" orientation="right" stroke="#a78bfa" domain={[50, 130]} tick={{ fontSize: 10 }} unit=" A" />
              <Tooltip
                contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <ReferenceLine y={58} yAxisId="left" stroke="#818cf8" strokeDasharray="3 3" label={{ value: 'Alerta kW', fill: '#818cf8', fontSize: 10 }} />
              <Line yAxisId="left" type="monotone" dataKey="power" name="Potência Ativa (kW)" stroke="#818cf8" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="current" name="Corrente Motor (A)" stroke="#a78bfa" strokeWidth={2} dot={false} />
            </LineChart>
          ) : (
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="timestamp" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" stroke="#10b981" domain={[0, 105]} tick={{ fontSize: 10 }} unit=" %" />
              <YAxis yAxisId="right" orientation="right" stroke="#38bdf8" domain={[-1.2, 0.8]} tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <ReferenceLine y={70} yAxisId="left" stroke="#f43f5e" strokeDasharray="3 3" label={{ value: 'Limiar Anomalia (70%)', fill: '#f43f5e', fontSize: 10 }} />
              <ReferenceLine y={-0.2} yAxisId="right" stroke="#38bdf8" strokeDasharray="3 3" label={{ value: 'Limiar Isolation Forest (-0.2)', fill: '#38bdf8', fontSize: 10 }} />
              <Line yAxisId="left" type="monotone" dataKey="healthScore" name="Health Score (%)" stroke="#10b981" strokeWidth={2.5} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="anomalyScore" name="Isolation Forest Score" stroke="#38bdf8" strokeWidth={1.8} strokeDasharray="4 2" dot={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
