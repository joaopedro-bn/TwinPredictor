import React from 'react';
import type { ScenarioType } from '../types';
import { SCENARIOS } from '../simulation/compressorEngine';
import { Sliders, AlertTriangle, ShieldCheck, Flame, Wrench, Droplets } from 'lucide-react';

interface ScenarioSelectorProps {
  currentScenario: ScenarioType;
  onSelectScenario: (scenario: ScenarioType) => void;
  severity: number;
  onSeverityChange: (severity: number) => void;
}

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  currentScenario,
  onSelectScenario,
  severity,
  onSeverityChange
}) => {
  const getIcon = (id: ScenarioType) => {
    switch (id) {
      case 'NORMAL':
        return ShieldCheck;
      case 'BEARING_WEAR':
        return Wrench;
      case 'FILTER_CLOG':
        return AlertTriangle;
      case 'AIR_LEAK':
        return Droplets;
      case 'COOLING_FAILURE':
        return Flame;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Sliders className="h-4 w-4 text-cyan-400" />
            Simulador de Cenários & Modos de Falha
          </h3>
          <p className="text-xs text-slate-400">
            Alterne entre cenários plausíveis de degradação baseados na rotina de manutenção Valgroup
          </p>
        </div>

        {/* Severity Slider */}
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
          <span className="text-[11px] text-slate-400 font-medium">Degradação:</span>
          <input
            type="range"
            min="0.2"
            max="1.0"
            step="0.1"
            value={severity}
            onChange={(e) => onSeverityChange(parseFloat(e.target.value))}
            className="w-24 accent-cyan-500 cursor-pointer"
            title="Intensidade da falha"
          />
          <span className="text-xs font-mono font-bold text-cyan-400">
            {Math.round(severity * 100)}%
          </span>
        </div>
      </div>

      {/* Scenario Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {(Object.keys(SCENARIOS) as ScenarioType[]).map((key) => {
          const scenario = SCENARIOS[key];
          const isSelected = currentScenario === key;
          const Icon = getIcon(key);

          let activeStyle = 'border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-400';
          if (isSelected) {
            if (key === 'NORMAL') {
              activeStyle = 'border-emerald-500/70 bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/40';
            } else {
              activeStyle = 'border-cyan-500/80 bg-cyan-500/10 text-cyan-200 ring-1 ring-cyan-500/40';
            }
          }

          return (
            <button
              key={key}
              onClick={() => onSelectScenario(key)}
              className={`p-3 rounded-lg border text-left transition flex flex-col justify-between ${activeStyle}`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                    {scenario.category}
                  </span>
                  <Icon className={`h-4 w-4 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                </div>
                <h4 className="text-xs font-bold text-slate-200 leading-tight mb-1">
                  {scenario.title}
                </h4>
                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {scenario.description}
                </p>
              </div>

              <div className="mt-2 pt-1.5 border-t border-slate-800/60 text-[10px] text-slate-500">
                <span className="font-semibold text-slate-400">Sintoma:</span> {scenario.expectedBehavior.split(',')[0]}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
