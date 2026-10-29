export type ConditionLevel = 'NORMAL' | 'ATENÇÃO' | 'ANOMALIA';

export interface TelemetryReading {
  timestamp: string;
  timeIndex: number;
  // 6 Grandezas obrigatórias do projeto TwinPredictor
  temperature: number; // °C (Temp. Descarga / Óleo)
  pressure: number;    // bar (Pressão da Linha de Ar)
  flowRate: number;    // m³/min (Vazão Volumétrica)
  vibration: number;   // mm/s RMS (Vibração Mecânica - ISO 17359/10816)
  current: number;     // A (Corrente Elétrica do Motor)
  power: number;       // kW (Potência Ativa Consumida)

  // Resultados dos Modelos e Indicadores
  healthScore: number;     // 0 a 100% (Indicador de síntese da condição)
  conditionLevel: ConditionLevel;
  anomalyScore: number;    // -1.0 (anomalia severa) a +0.5 (altamente normal)
  isAnomaly: boolean;
  contributingFactors: string[]; // Variáveis que mais desviaram
}

export type ScenarioType = 
  | 'NORMAL'
  | 'BEARING_WEAR'
  | 'FILTER_CLOG'
  | 'AIR_LEAK'
  | 'COOLING_FAILURE';

export interface ScenarioDefinition {
  id: ScenarioType;
  title: string;
  category: string;
  description: string;
  impactSummary: string;
  expectedBehavior: string;
}

export interface MaintenanceAlert {
  id: string;
  timestamp: string;
  level: ConditionLevel;
  title: string;
  variable: string;
  measuredValue: string;
  baselineValue: string;
  rootCauseHypothesis: string;
  recommendedAction: string;
  acknowledged: boolean;
}

export interface ModelPerformanceMetrics {
  algorithm: string;
  samplesEvaluated: number;
  precision: number;
  recall: number;
  f1Score: number;
  falsePositiveRate: number;
  accuracy: number;
  confusionMatrix: {
    tp: number;
    fp: number;
    tn: number;
    fn: number;
  };
}
