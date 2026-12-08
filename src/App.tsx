import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CompressorViewer3D } from './components/CompressorViewer3D';
import { ConditionPanel } from './components/ConditionPanel';
import { ProjectOverview } from './components/ProjectOverview';
import { ScenarioBar } from './components/ScenarioBar';
import { TelemetryStrip } from './components/TelemetryStrip';
import { TopBar, type ActiveScreen } from './components/TopBar';
import { TrendCharts } from './components/TrendCharts';
import { EQUIPMENT, SCENARIOS } from './sim/compressor';
import { diagnose, makeAlert, makeSample, RAMP_STEPS, trainDetector } from './sim/model';
import type { Alert, ComponentId, Sample, ScenarioId, VariableKey } from './types';

const INITIAL_WINDOW = 32;
const MAX_WINDOW = 40;

function buildInitialHistory(model: ReturnType<typeof trainDetector>): Sample[] {
  const list: Sample[] = [];
  let prev: number | null = null;
  const now = Date.now();
  for (let i = 0; i < INITIAL_WINDOW; i++) {
    const sampleDate = new Date(now - (INITIAL_WINDOW - 1 - i) * 2000);
    const s = makeSample(model, 'normal', i, 0, prev, sampleDate);
    prev = s.anomalyScore;
    list.push(s);
  }
  return list;
}

export function App() {
  const model = useMemo(() => trainDetector(), []);

  const [screen, setScreen] = useState<ActiveScreen>('monitoring');
  const [scenario, setScenario] = useState<ScenarioId>('normal');
  const [severity, setSeverity] = useState<number>(0);
  const [autoRamp, setAutoRamp] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<1 | 2>(1);

  const [selectedVariable, setSelectedVariable] = useState<VariableKey>('temperature');
  const [selectedComponent, setSelectedComponent] = useState<ComponentId | null>(null);

  const [history, setHistory] = useState<Sample[]>(() => buildInitialHistory(model));
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const stepRef = useRef<number>(INITIAL_WINDOW);
  const severityRef = useRef<number>(0);
  const smoothedScoreRef = useRef<number | null>(
    history.length > 0 ? history[history.length - 1].anomalyScore : null,
  );
  const lastAlertKeyRef = useRef<string>('');
  const lastAlertTickRef = useRef<number>(0);

  const currentSample = history[history.length - 1];

  const updateSeverity = useCallback((val: number) => {
    severityRef.current = val;
    setSeverity(val);
  }, []);

  // Troca de cenário: inicia rampa progressiva em falhas para demonstrar transição gradual
  const handleSelectScenario = useCallback(
    (next: ScenarioId) => {
      setScenario(next);
      if (next === 'normal') {
        updateSeverity(0);
        setAutoRamp(true);
      } else {
        updateSeverity(0.22);
        setAutoRamp(true);
        setIsPlaying(true);
      }
    },
    [updateSeverity],
  );

  // Loop de aquisição simulada
  useEffect(() => {
    if (!isPlaying) return;

    const intervalMs = speed === 2 ? 750 : 1500;
    const timer = window.setInterval(() => {
      stepRef.current += 1;
      const t = stepRef.current;

      const nextSev =
        scenario === 'normal'
          ? 0
          : autoRamp
            ? Math.min(1, severityRef.current + 1 / (RAMP_STEPS * 0.45))
            : severityRef.current;

      severityRef.current = nextSev;
      setSeverity(nextSev);

      const nextSample = makeSample(
        model,
        scenario,
        t,
        nextSev,
        smoothedScoreRef.current,
        new Date(),
      );
      smoothedScoreRef.current = nextSample.anomalyScore;

      setHistory((prevHist) => [...prevHist, nextSample].slice(-MAX_WINDOW));

      if (nextSample.condition !== 'normal') {
        const alert = makeAlert(nextSample);
        if (alert) {
          const key = `${alert.level}:${alert.title}`;
          if (key !== lastAlertKeyRef.current || t - lastAlertTickRef.current >= 10) {
            lastAlertKeyRef.current = key;
            lastAlertTickRef.current = t;
            setAlerts((prev) => [alert, ...prev].slice(0, 20));
          }
        }
      } else {
        lastAlertKeyRef.current = '';
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, scenario, autoRamp, model]);

  const handleReset = useCallback(() => {
    stepRef.current = INITIAL_WINDOW;
    lastAlertKeyRef.current = '';
    lastAlertTickRef.current = 0;
    setScenario('normal');
    updateSeverity(0);
    setAutoRamp(true);
    setSelectedComponent(null);
    setAlerts([]);
    const initial = buildInitialHistory(model);
    smoothedScoreRef.current = initial[initial.length - 1]?.anomalyScore ?? null;
    setHistory(initial);
  }, [model, updateSeverity]);

  // Componente destacado por alerta no 3D
  const alertComponent: ComponentId | null = useMemo(() => {
    if (currentSample.condition === 'normal') return null;
    return diagnose(currentSample).component ?? SCENARIOS[scenario].component;
  }, [currentSample, scenario]);

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink">
      <TopBar
        screen={screen}
        onScreenChange={setScreen}
        condition={currentSample.condition}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-5">
        {screen === 'monitoring' ? (
          <div className="space-y-4 fade-in">
            <ScenarioBar
              scenario={scenario}
              onSelectScenario={handleSelectScenario}
              severity={severity}
              autoRamp={autoRamp}
              onAutoRampChange={setAutoRamp}
              onSeverityChange={updateSeverity}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8">
                <CompressorViewer3D
                  sample={currentSample}
                  isPlaying={isPlaying}
                  alertComponent={alertComponent}
                  selectedComponent={selectedComponent}
                  onSelectComponent={setSelectedComponent}
                  selectedVariable={selectedVariable}
                  onSelectVariable={setSelectedVariable}
                />
              </div>
              <div className="lg:col-span-4">
                <ConditionPanel
                  sample={currentSample}
                  model={model}
                  alerts={alerts}
                  onClearAlerts={() => setAlerts([])}
                  onFocusComponent={setSelectedComponent}
                />
              </div>
            </div>

            <TelemetryStrip
              sample={currentSample}
              selectedVariable={selectedVariable}
              onSelectVariable={setSelectedVariable}
              onFocusComponent={setSelectedComponent}
            />

            <TrendCharts
              history={history}
              selectedVariable={selectedVariable}
              model={model}
            />
          </div>
        ) : (
          <ProjectOverview onBackToMonitoring={() => setScreen('monitoring')} />
        )}
      </main>

      <footer className="border-t border-line bg-surface/70 px-4 sm:px-6 py-3 text-xs text-muted">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="font-semibold text-ink">TwinPredictor</strong> · Protótipo conceitual de gêmeo digital ({EQUIPMENT.manufacturer} {EQUIPMENT.model})
          </span>
          <span>
            Valgroup · Detecção multivariada via Isolation Forest · Apoio à decisão (modo somente leitura)
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
