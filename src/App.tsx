import { useState, useEffect, useRef } from 'react';
import type { TelemetryReading, ScenarioType, MaintenanceAlert } from './types';
import { generateReading, generateAlertsForReading } from './simulation/compressorEngine';
import { Header } from './components/Header';
import { DigitalTwinViewer } from './components/DigitalTwinViewer';
import { HealthScoreCard } from './components/HealthScoreCard';
import { TelemetryCards } from './components/TelemetryCards';
import { TelemetryCharts } from './components/TelemetryCharts';
import { ScenarioSelector } from './components/ScenarioSelector';
import { AlertsFeed } from './components/AlertsFeed';
import { ModelEvaluationTab } from './components/ModelEvaluationTab';
import { ArchitectureTab } from './components/ArchitectureTab';

export function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'architecture'>('dashboard');
  const [scenario, setScenario] = useState<ScenarioType>('NORMAL');
  const [severity, setSeverity] = useState<number>(0.85);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);
  const timeStepRef = useRef<number>(20);

  // Histórico de leituras para gráficos
  const [history, setHistory] = useState<TelemetryReading[]>(() => {
    const initial: TelemetryReading[] = [];
    for (let i = 0; i < 20; i++) {
      initial.push(generateReading('NORMAL', i, 0.5));
    }
    return initial;
  });

  // Alertas gerados
  const [alerts, setAlerts] = useState<MaintenanceAlert[]>([]);
  const lastAlertTimeRef = useRef<number>(0);

  // Leitura atual
  const currentReading = history[history.length - 1] || generateReading('NORMAL', 0, 0.5);

  // Loop de simulação em tempo real
  useEffect(() => {
    if (!isPlaying) return;

    const intervalTime = Math.max(400, 2500 / speed);
    const interval = setInterval(() => {
      timeStepRef.current += 1;
      const nextTime = timeStepRef.current;
      const newReading = generateReading(scenario, nextTime, severity);

      setHistory((prevHistory) => {
        const updated = [...prevHistory, newReading];
        return updated.slice(-30); // mantém as últimas 30 leituras na janela deslizante
      });

      // Avaliação de geração de alertas
      const now = Date.now();
      if (newReading.conditionLevel !== 'NORMAL' && now - lastAlertTimeRef.current > 7000 / speed) {
        const alert = generateAlertsForReading(newReading, scenario);
        if (alert) {
          setAlerts((prevAlerts) => [alert, ...prevAlerts.slice(0, 19)]);
          lastAlertTimeRef.current = now;
        }
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isPlaying, speed, scenario, severity]);

  const handleTogglePlay = () => setIsPlaying((p) => !p);

  const handleReset = () => {
    timeStepRef.current = 20;
    const initial: TelemetryReading[] = [];
    for (let i = 0; i < 20; i++) {
      initial.push(generateReading(scenario, i, severity));
    }
    setHistory(initial);
  };

  const handleAcknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Header */}
      <Header
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 lg:p-6 space-y-4 lg:space-y-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-4 lg:space-y-6 animate-fadeIn">
            {/* Top Control: Scenario Selector */}
            <ScenarioSelector
              currentScenario={scenario}
              onSelectScenario={setScenario}
              severity={severity}
              onSeverityChange={setSeverity}
            />

            {/* Middle Section: Digital Twin Visual Mirror & Health Score Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8">
                <DigitalTwinViewer currentReading={currentReading} isPlaying={isPlaying} />
              </div>
              <div className="lg:col-span-4">
                <HealthScoreCard reading={currentReading} />
              </div>
            </div>

            {/* 6 Key Operational Telemetry KPI Cards */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Grandezas Monitoradas em Tempo Real (6 Variáveis de Escopo)
                </h3>
                <span className="text-[11px] text-cyan-400 font-mono">
                  Última leitura: {currentReading.timestamp}
                </span>
              </div>
              <TelemetryCards reading={currentReading} />
            </div>

            {/* Bottom Section: Trend Charts & Maintenance Alerts Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7">
                <TelemetryCharts history={history} />
              </div>
              <div className="lg:col-span-5">
                <AlertsFeed
                  alerts={alerts}
                  onAcknowledge={handleAcknowledgeAlert}
                  onClear={handleClearAlerts}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && <ModelEvaluationTab />}

        {activeTab === 'architecture' && <ArchitectureTab />}
      </main>

      {/* Industrial Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-4 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block"></span>
            <span>
              <strong>TwinPredictor</strong> &bull; Gêmeo Digital para Manutenção Preditiva de Compressores de Ar
            </span>
          </div>
          <div>
            <span>Projeto Valgroup &bull; Base Teórica: Isolation Forest (Liu et al., 2008) &bull; Normas ISO 17359 / IEC 62443</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
