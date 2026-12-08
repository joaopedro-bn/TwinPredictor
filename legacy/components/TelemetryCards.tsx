import React from 'react';
import type { TelemetryReading } from '../types';
import { LIMITS } from '../simulation/compressorEngine';
import { Thermometer, Gauge, Wind, Activity, Zap, Cpu } from 'lucide-react';

interface TelemetryCardsProps {
  reading: TelemetryReading;
}

export const TelemetryCards: React.FC<TelemetryCardsProps> = ({ reading }) => {
  const cards = [
    {
      id: 'temperature',
      name: 'Temperatura de Descarga',
      value: reading.temperature,
      unit: '°C',
      icon: Thermometer,
      normal: '< 86 °C',
      maxSafe: LIMITS.temperature.critMax,
      percentage: Math.min(100, Math.max(0, ((reading.temperature - 60) / (LIMITS.temperature.critMax - 60)) * 100)),
      isWarning: reading.temperature > LIMITS.temperature.normalMax && reading.temperature <= LIMITS.temperature.critMax,
      isDanger: reading.temperature > LIMITS.temperature.critMax,
      context: 'Sensor PT100 no elemento compressor'
    },
    {
      id: 'pressure',
      name: 'Pressão da Linha',
      value: reading.pressure,
      unit: 'bar',
      icon: Gauge,
      normal: '7.2 - 7.8 bar',
      maxSafe: LIMITS.pressure.normalMax,
      percentage: Math.min(100, Math.max(0, (reading.pressure / 9.0) * 100)),
      isWarning: reading.pressure < LIMITS.pressure.warnMin || reading.pressure > LIMITS.pressure.normalMax + 0.3,
      isDanger: reading.pressure < LIMITS.pressure.critMin,
      context: 'Transmissor piezorresistivo de linha'
    },
    {
      id: 'flowRate',
      name: 'Vazão Volumétrica',
      value: reading.flowRate,
      unit: 'm³/min',
      icon: Wind,
      normal: '12.5 - 15.0 m³/min',
      maxSafe: LIMITS.flowRate.normalMax,
      percentage: Math.min(100, Math.max(0, (reading.flowRate / 16.0) * 100)),
      isWarning: reading.flowRate < LIMITS.flowRate.normalMin && reading.flowRate >= LIMITS.flowRate.critMin,
      isDanger: reading.flowRate < LIMITS.flowRate.critMin,
      context: 'Medidor térmico de fluxo de ar'
    },
    {
      id: 'vibration',
      name: 'Vibração dos Mancais',
      value: reading.vibration,
      unit: 'mm/s RMS',
      icon: Activity,
      normal: '< 2.5 mm/s',
      maxSafe: LIMITS.vibration.critMax,
      percentage: Math.min(100, Math.max(0, (reading.vibration / 6.0) * 100)),
      isWarning: reading.vibration > LIMITS.vibration.normalMax && reading.vibration <= LIMITS.vibration.critMax,
      isDanger: reading.vibration > LIMITS.vibration.critMax,
      context: 'Acelerômetro conforme ISO 17359'
    },
    {
      id: 'current',
      name: 'Corrente Elétrica',
      value: reading.current,
      unit: 'A',
      icon: Cpu,
      normal: '< 92 A',
      maxSafe: LIMITS.current.critMax,
      percentage: Math.min(100, Math.max(0, (reading.current / 115) * 100)),
      isWarning: reading.current > LIMITS.current.normalMax && reading.current <= LIMITS.current.critMax,
      isDanger: reading.current > LIMITS.current.critMax,
      context: 'TCs trifásicos no motor WEG 380V'
    },
    {
      id: 'power',
      name: 'Potência Consumida',
      value: reading.power,
      unit: 'kW',
      icon: Zap,
      normal: '< 54 kW',
      maxSafe: LIMITS.power.critMax,
      percentage: Math.min(100, Math.max(0, (reading.power / 70) * 100)),
      isWarning: reading.power > LIMITS.power.normalMax && reading.power <= LIMITS.power.critMax,
      isDanger: reading.power > LIMITS.power.critMax,
      context: 'Medidor de energia ativa da subestação'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        
        let statusColor = 'text-cyan-400';
        let barColor = 'bg-cyan-500';
        let borderColor = 'border-slate-800';
        let bgGlow = '';

        if (card.isDanger) {
          statusColor = 'text-rose-400';
          barColor = 'bg-rose-500';
          borderColor = 'border-rose-500/50';
          bgGlow = 'bg-rose-500/5';
        } else if (card.isWarning) {
          statusColor = 'text-amber-400';
          barColor = 'bg-amber-500';
          borderColor = 'border-amber-500/50';
          bgGlow = 'bg-amber-500/5';
        }

        return (
          <div
            key={card.id}
            className={`bg-slate-900 border ${borderColor} ${bgGlow} rounded-xl p-3.5 shadow-sm transition-all hover:border-slate-700 flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between text-slate-400 mb-1.5">
                <span className="text-[11px] font-semibold truncate pr-1" title={card.name}>
                  {card.name}
                </span>
                <Icon className={`h-4 w-4 ${statusColor} shrink-0`} />
              </div>

              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-extrabold text-white font-mono tracking-tight">
                  {card.value}
                </span>
                <span className="text-xs text-slate-400 font-medium">{card.unit}</span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800/60">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono">
                <span>Ref: {card.normal}</span>
                <span className={statusColor}>
                  {card.isDanger ? 'Crítico' : card.isWarning ? 'Atenção' : 'Nominal'}
                </span>
              </div>

              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full ${barColor} transition-all duration-300 rounded-full`}
                  style={{ width: `${card.percentage}%` }}
                />
              </div>

              <span className="text-[9px] text-slate-500 truncate block mt-1" title={card.context}>
                {card.context}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
