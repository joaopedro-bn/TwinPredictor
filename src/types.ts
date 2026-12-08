export type Condition = 'normal' | 'atencao' | 'anomalia';

/** As seis grandezas monitoradas definidas no escopo do projeto. */
export type VariableKey = 'temperature' | 'pressure' | 'flow' | 'vibration' | 'current' | 'power';

export type Readings = Record<VariableKey, number>;

export interface Sample extends Readings {
  t: number;            // índice da amostra
  time: string;         // hh:mm:ss
  anomalyScore: number; // Isolation Forest, 0..1 (≈0,4–0,5 normal; →1 anômalo)
  healthScore: number;  // 0..100 (indicador próprio, fórmula provisória)
  condition: Condition;
  deviations: Record<VariableKey, number>; // desvio padronizado (z) por variável
}

export type ScenarioId = 'normal' | 'valve' | 'rider' | 'cooler' | 'filter' | 'drive' | 'leak';

/** Componentes do modelo 3D que podem ser destacados. */
export type ComponentId =
  | 'cooler'
  | 'intake'
  | 'motor'
  | 'belt'
  | 'crankcase'
  | 'stage1'
  | 'stage2'
  | 'dampers'
  | 'piping'
  | 'frame'
  | 'panel';

export interface Scenario {
  id: ScenarioId;
  name: string;
  description: string;
  expected: string;
  component: ComponentId | null;
}

export interface Alert {
  id: string;
  time: string;
  level: Exclude<Condition, 'normal'>;
  title: string;
  detail: string;
  action: string;
  component: ComponentId | null;
}
