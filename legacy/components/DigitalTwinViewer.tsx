import React, { useState } from 'react';
import type { TelemetryReading } from '../types';
import { Thermometer, Gauge, Activity, Zap, Info, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

interface DigitalTwinViewerProps {
  currentReading: TelemetryReading;
  isPlaying: boolean;
}

export const DigitalTwinViewer: React.FC<DigitalTwinViewerProps> = ({ currentReading, isPlaying }) => {
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  const getConditionColor = (level: string) => {
    switch (level) {
      case 'NORMAL':
        return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
      case 'ATENÇÃO':
        return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
      case 'ANOMALIA':
        return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
      default:
        return 'text-slate-400 border-slate-700 bg-slate-800';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg relative overflow-hidden">
      {/* Background ambient lighting based on health condition */}
      <div
        className={`absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none transition-colors duration-700 ${
          currentReading.conditionLevel === 'NORMAL'
            ? 'bg-emerald-500'
            : currentReading.conditionLevel === 'ATENÇÃO'
            ? 'bg-amber-500'
            : 'bg-rose-600'
        }`}
      />

      {/* Header of Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Representação do Gêmeo Digital (Digital Twin Mirror)
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">
              <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-cyan-400 animate-ping' : 'bg-slate-500'}`} />
              Espelhamento Virtual Ativo
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Compressor de Parafuso Lubrificado &bull; TAG: CP-04 &bull; Linha de Reciclagem e Transformação Valgroup
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded-md text-xs font-bold border flex items-center gap-1.5 ${getConditionColor(currentReading.conditionLevel)}`}>
            {currentReading.conditionLevel === 'NORMAL' && <CheckCircle2 className="h-3.5 w-3.5" />}
            {currentReading.conditionLevel === 'ATENÇÃO' && <AlertTriangle className="h-3.5 w-3.5" />}
            {currentReading.conditionLevel === 'ANOMALIA' && <AlertOctagon className="h-3.5 w-3.5" />}
            <span>Status: {currentReading.conditionLevel}</span>
          </div>
        </div>
      </div>

      {/* Interactive Schematic Diagram */}
      <div className="relative bg-slate-950/70 border border-slate-800/80 rounded-lg p-3 lg:p-6 overflow-hidden">
        {/* Subtle grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#38bdf8 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* SVG Compressor Model Visualization */}
          <div className="lg:col-span-8 flex justify-center py-2 relative">
            <svg viewBox="0 0 680 340" className="w-full max-w-2xl h-auto drop-shadow-2xl">
              <defs>
                <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="50%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="screwGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#0369a1" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="50%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>

              {/* Base Platform */}
              <rect x="50" y="270" width="580" height="20" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="2" />
              <rect x="65" y="290" width="40" height="15" rx="2" fill="#1e293b" />
              <rect x="575" y="290" width="40" height="15" rx="2" fill="#1e293b" />
              <rect x="320" y="290" width="40" height="15" rx="2" fill="#1e293b" />

              {/* 1. Electric Motor (WEG 75 kW) */}
              <g className="cursor-pointer transition transform hover:scale-[1.01]" onClick={() => setActiveHotspot('motor')}>
                <rect x="80" y="130" width="140" height="135" rx="10" fill="url(#metalGrad)" stroke="#38bdf8" strokeWidth="1.5" />
                {/* Motor fins */}
                <line x1="88" y1="145" x2="212" y2="145" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="160" x2="212" y2="160" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="175" x2="212" y2="175" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="190" x2="212" y2="190" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="205" x2="212" y2="205" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="220" x2="212" y2="220" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="235" x2="212" y2="235" stroke="#475569" strokeWidth="2" />
                <line x1="88" y1="250" x2="212" y2="250" stroke="#475569" strokeWidth="2" />
                {/* Motor Junction Box */}
                <rect x="120" y="105" width="60" height="25" rx="3" fill="#0284c7" stroke="#38bdf8" strokeWidth="1" />
                <text x="150" y="122" fill="#ffffff" fontSize="9" textAnchor="middle" fontWeight="bold">380V AC</text>
                {/* Motor Label */}
                <text x="150" y="200" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">MOTOR 75kW</text>
              </g>

              {/* Coupling & Shaft */}
              <rect x="220" y="180" width="30" height="35" rx="3" fill="#64748b" stroke="#94a3b8" />
              {isPlaying && (
                <line x1="235" y1="175" x2="235" y2="220" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 3">
                  <animate attributeName="stroke-dashoffset" from="0" to="12" dur="0.4s" repeatCount="indefinite" />
                </line>
              )}

              {/* 2. Screw Compressor Element (Unidade Compressora) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('screw')}>
                <rect x="250" y="145" width="160" height="105" rx="8" fill="url(#metalGrad)" stroke={currentReading.vibration > 3.0 ? '#f43f5e' : '#0ea5e9'} strokeWidth="2" />
                
                {/* Animated Rotors representation */}
                <rect x="265" y="160" width="130" height="32" rx="6" fill="url(#screwGrad)" stroke="#38bdf8" strokeWidth="1" />
                <rect x="265" y="198" width="130" height="32" rx="6" fill="url(#screwGrad)" stroke="#38bdf8" strokeWidth="1" />
                
                {/* Internal rotor helical teeth lines */}
                {isPlaying && (
                  <>
                    <path d="M 270 162 Q 285 176 300 162 Q 315 176 330 162 Q 345 176 360 162 Q 375 176 390 162" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.6">
                      <animate attributeName="d" 
                        values="M 270 162 Q 285 176 300 162 Q 315 176 330 162 Q 345 176 360 162 Q 375 176 390 162; M 270 176 Q 285 162 300 176 Q 315 162 330 176 Q 345 162 360 176 Q 375 162 390 176; M 270 162 Q 285 176 300 162 Q 315 176 330 162 Q 345 176 360 162 Q 375 176 390 162" 
                        dur="0.6s" repeatCount="indefinite" />
                    </path>
                    <path d="M 270 202 Q 285 216 300 202 Q 315 216 330 202 Q 345 216 360 202 Q 375 216 390 202" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.6">
                      <animate attributeName="d" 
                        values="M 270 216 Q 285 202 300 216 Q 315 202 330 216 Q 345 202 360 216 Q 375 202 390 216; M 270 202 Q 285 216 300 202 Q 315 216 330 202 Q 345 216 360 202 Q 375 216 390 202; M 270 216 Q 285 202 300 216 Q 315 202 330 216 Q 345 202 360 216 Q 375 202 390 216" 
                        dur="0.6s" repeatCount="indefinite" />
                    </path>
                  </>
                )}

                <text x="330" y="242" fill="#cbd5e1" fontSize="9" textAnchor="middle" fontWeight="bold">ELEMENTO COMPRESSOR DUPLO</text>
              </g>

              {/* 3. Air Intake Filter (Filtro de Admissão) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('filter')}>
                <path d="M 290 60 L 370 60 L 360 120 L 300 120 Z" fill="#334155" stroke={currentReading.flowRate < 11.5 ? '#f43f5e' : '#38bdf8'} strokeWidth="1.5" />
                {/* Filter ribs */}
                <line x1="300" y1="75" x2="360" y2="75" stroke="#64748b" strokeWidth="1.5" strokeDasharray="2 2" />
                <line x1="305" y1="90" x2="355" y2="90" stroke="#64748b" strokeWidth="1.5" strokeDasharray="2 2" />
                <line x1="310" y1="105" x2="350" y2="105" stroke="#64748b" strokeWidth="1.5" strokeDasharray="2 2" />
                {/* Intake Pipe to Screw */}
                <rect x="320" y="120" width="20" height="25" fill="#475569" />
                <text x="330" y="50" fill="#94a3b8" fontSize="9" textAnchor="middle" fontWeight="bold">FILTRO ADMISSÃO</text>
              </g>

              {/* 4. Oil-Air Separator Tank (Vaso Separador Ar/Óleo) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('separator')}>
                <rect x="440" y="100" width="90" height="170" rx="20" fill="url(#metalGrad)" stroke="#64748b" strokeWidth="2" />
                {/* Sight glass */}
                <rect x="475" y="170" width="20" height="50" rx="5" fill="#0f172a" stroke="#eab308" strokeWidth="1" />
                <rect x="477" y="190" width="16" height="28" fill="#ca8a04" opacity="0.8" />
                <text x="485" y="240" fill="#94a3b8" fontSize="9" textAnchor="middle" fontWeight="bold">SEPARADOR</text>
                <text x="485" y="252" fill="#64748b" fontSize="8" textAnchor="middle">AR / ÓLEO</text>
              </g>

              {/* Discharge Pipe connecting Compressor to Separator */}
              <path d="M 410 185 L 440 185" fill="none" stroke="url(#pipeGrad)" strokeWidth="12" />

              {/* 5. Air Aftercooler / Radiator (Trocador de Calor) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('cooler')}>
                <rect x="560" y="90" width="70" height="120" rx="6" fill="#1e293b" stroke={currentReading.temperature > 90 ? '#f43f5e' : '#38bdf8'} strokeWidth="1.5" />
                {/* Radiator Grid */}
                {[102, 114, 126, 138, 150, 162, 174, 186, 198].map((y) => (
                  <line key={y} x1="566" y1={y} x2="624" y2={y} stroke="#475569" strokeWidth="1.5" />
                ))}
                {/* Fan Icon / blades */}
                <circle cx="595" cy="150" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
                {isPlaying && (
                  <path d="M 595 138 L 595 162 M 583 150 L 607 150" stroke="#38bdf8" strokeWidth="2">
                    <animateTransform attributeName="transform" type="rotate" from="0 595 150" to="360 595 150" dur="0.8s" repeatCount="indefinite" />
                  </path>
                )}
                <text x="595" y="80" fill="#94a3b8" fontSize="9" textAnchor="middle" fontWeight="bold">RADIADOR / ÓLEO</text>
              </g>

              {/* Compressed Air Outlet to Plant Line */}
              <path d="M 530 130 L 560 130" fill="none" stroke="url(#pipeGrad)" strokeWidth="10" />
              <path d="M 630 150 L 670 150" fill="none" stroke="#0ea5e9" strokeWidth="8" strokeDasharray={isPlaying ? "4 4" : "0"} />
              <polygon points="665,145 675,150 665,155" fill="#0ea5e9" />
              <text x="640" y="135" fill="#38bdf8" fontSize="9" fontWeight="bold">LINHA VALGROUP</text>

              {/* SENSOR HOTSPOTS (INTERACTIVE) */}

              {/* Sensor 1: Vibração (Mancal Parafuso) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('vibration')}>
                <circle cx="260" cy="150" r="12" fill={currentReading.vibration > 3.0 ? '#e11d48' : '#0284c7'} className="animate-pulse opacity-90" />
                <circle cx="260" cy="150" r="6" fill="#ffffff" />
                <text x="260" y="132" fill="#f8fafc" fontSize="9" textAnchor="middle" fontWeight="bold" className="drop-shadow">S1: VIBRAÇÃO</text>
              </g>

              {/* Sensor 2: Temperatura (Descarga) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('temperature')}>
                <circle cx="420" cy="175" r="12" fill={currentReading.temperature > 90 ? '#e11d48' : '#0284c7'} className="animate-pulse opacity-90" />
                <circle cx="420" cy="175" r="6" fill="#ffffff" />
                <text x="420" y="160" fill="#f8fafc" fontSize="9" textAnchor="middle" fontWeight="bold" className="drop-shadow">S2: TEMP.</text>
              </g>

              {/* Sensor 3: Corrente e Potência (Motor) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('power')}>
                <circle cx="150" cy="105" r="12" fill="#0284c7" className="animate-pulse opacity-90" />
                <circle cx="150" cy="105" r="6" fill="#ffffff" />
                <text x="150" y="90" fill="#f8fafc" fontSize="9" textAnchor="middle" fontWeight="bold" className="drop-shadow">S3: kW / A</text>
              </g>

              {/* Sensor 4: Pressão e Vazão (Descarga Final) */}
              <g className="cursor-pointer" onClick={() => setActiveHotspot('pressure')}>
                <circle cx="650" cy="150" r="12" fill={currentReading.pressure < 6.8 ? '#e11d48' : '#0284c7'} className="animate-pulse opacity-90" />
                <circle cx="650" cy="150" r="6" fill="#ffffff" />
                <text x="645" y="180" fill="#f8fafc" fontSize="9" textAnchor="middle" fontWeight="bold" className="drop-shadow">S4: PRESSÃO/VAZÃO</text>
              </g>
            </svg>
          </div>

          {/* Quick Hotspot Details & Diagnostics Sidebar */}
          <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-lg p-3 text-xs flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-cyan-400" />
                  Inspeção do Ponto de Sensoriamento
                </span>
                <span className="text-[10px] text-slate-500">Clique nos pontos S1 a S4</span>
              </div>

              {activeHotspot === 'vibration' && (
                <div className="space-y-1.5 animate-fadeIn">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold">
                    <Activity className="h-4 w-4" />
                    <span>S1: Acelerômetro Triaxial (Mancais)</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Instalado na carcaça do elemento compressor. Monitora vibração em mm/s RMS de acordo com a norma <strong>ISO 17359</strong>.
                  </p>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 mt-2">
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Vibração Medida:</span>
                      <strong className={currentReading.vibration > 3 ? 'text-rose-400' : 'text-emerald-400'}>
                        {currentReading.vibration} mm/s RMS
                      </strong>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[10px] mt-1">
                      <span>Limite Atenção: 2.8 mm/s</span>
                      <span>Limite Crítico: 4.5 mm/s</span>
                    </div>
                  </div>
                </div>
              )}

              {activeHotspot === 'temperature' && (
                <div className="space-y-1.5 animate-fadeIn">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold">
                    <Thermometer className="h-4 w-4" />
                    <span>S2: Termoresistência PT100 (Descarga de Óleo/Ar)</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Mede a temperatura na saída dos parafusos antes do separador ar/óleo.
                  </p>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 mt-2">
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Temperatura:</span>
                      <strong className={currentReading.temperature > 90 ? 'text-rose-400' : 'text-emerald-400'}>
                        {currentReading.temperature} °C
                      </strong>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[10px] mt-1">
                      <span>Faixa Normal: 75°C - 85°C</span>
                      <span>Alarme Valgroup: 98°C</span>
                    </div>
                  </div>
                </div>
              )}

              {activeHotspot === 'power' && (
                <div className="space-y-1.5 animate-fadeIn">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold">
                    <Zap className="h-4 w-4" />
                    <span>S3: Transdutor Multimedidor de Potência & Corrente</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Integrado ao inversor/painel de partida suave do motor trifásico. Avalia eficiência energética (kW/m³).
                  </p>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 mt-2 space-y-1">
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Potência Consumida:</span>
                      <strong>{currentReading.power} kW</strong>
                    </div>
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Corrente Elétrica:</span>
                      <strong>{currentReading.current} A</strong>
                    </div>
                  </div>
                </div>
              )}

              {(!activeHotspot || activeHotspot === 'pressure') && (
                <div className="space-y-1.5 animate-fadeIn">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold">
                    <Gauge className="h-4 w-4" />
                    <span>S4: Transmissor de Pressão Piezorresistivo & Vazão Térmica</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Monitora a vazão mássica entregue para as máquinas de extrusão e a pressão no manifold de distribuição.
                  </p>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 mt-2 space-y-1">
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Pressão de Rede:</span>
                      <strong className={currentReading.pressure < 6.8 ? 'text-amber-400' : 'text-emerald-400'}>
                        {currentReading.pressure} bar
                      </strong>
                    </div>
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Vazão Entregue:</span>
                      <strong>{currentReading.flowRate} m³/min</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
              <span>Coleta a cada 5s</span>
              <span className="text-emerald-400 flex items-center gap-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Telemetria OK
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
