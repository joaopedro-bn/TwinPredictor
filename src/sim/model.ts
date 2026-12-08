import type { Alert, Condition, ComponentId, Readings, Sample, ScenarioId, VariableKey } from '../types';
import { generateReadings, limitExcess, VARIABLE_ORDER, VARIABLES } from './compressor';
import { IsolationForest } from './isolationForest';

/** Quantos passos a degradação leva para ir de 0 a 100% de severidade. */
export const RAMP_STEPS = 48;

export interface DetectorModel {
  forest: IsolationForest;
  mean: number[];
  std: number[];
  baseline: number;   // escore típico em operação normal (mediana do treino)
  warnAt: number;     // limiar de atenção (quantil 99% do treino)
  anomalyAt: number;  // limiar de anomalia
  trainingSize: number;
}

const toVector = (r: Readings) => VARIABLE_ORDER.map((k) => r[k]);

function quantile(sorted: number[], q: number): number {
  const i = Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))));
  return sorted[i];
}

/** Treina o detector com amostras de operação normal simulada. */
export function trainDetector(size = 1500): DetectorModel {
  const raw: number[][] = [];
  for (let i = 0; i < size; i++) raw.push(toVector(generateReadings('normal', i, 0)));

  const dims = raw[0].length;
  const mean = Array.from({ length: dims }, (_, d) => raw.reduce((a, r) => a + r[d], 0) / size);
  const std = Array.from({ length: dims }, (_, d) =>
    Math.sqrt(raw.reduce((a, r) => a + (r[d] - mean[d]) ** 2, 0) / size) || 1,
  );
  const scaled = raw.map((r) => r.map((v, d) => (v - mean[d]) / std[d]));

  const forest = new IsolationForest(100, 256).fit(scaled);
  const scores = scaled.map((x) => forest.score(x)).sort((a, b) => a - b);

  const baseline = quantile(scores, 0.5);
  const warnAt = quantile(scores, 0.99);
  const anomalyAt = warnAt + 0.06;

  return { forest, mean, std, baseline, warnAt, anomalyAt, trainingSize: size };
}

export interface Evaluation {
  anomalyScore: number;
  healthScore: number;
  condition: Condition;
  deviations: Record<VariableKey, number>;
}

/**
 * Avalia uma leitura.
 * smoothedPrev: escore suavizado anterior (média móvel exponencial evita alternância de estado por ruído).
 */
export function evaluate(model: DetectorModel, r: Readings, smoothedPrev: number | null): Evaluation {
  const x = toVector(r).map((v, d) => (v - model.mean[d]) / model.std[d]);
  const raw = model.forest.score(x);
  const anomalyScore = smoothedPrev === null ? raw : smoothedPrev * 0.6 + raw * 0.4;

  const deviations = {} as Record<VariableKey, number>;
  VARIABLE_ORDER.forEach((k, d) => (deviations[k] = x[d]));

  // Health Score — fórmula PROVISÓRIA (a ser definida e testada na Entrega 3):
  // 100 − 55·(desvio do escore de anomalia) − 45·(maior excesso de limite operacional)
  const a = Math.max(0, Math.min(1, (anomalyScore - model.baseline) / (0.78 - model.baseline)));
  const worstLimit = Math.min(1, Math.max(...VARIABLE_ORDER.map((k) => limitExcess(k, r[k]))));
  const healthScore = Math.round(Math.max(0, Math.min(100, 100 - 55 * a - 45 * worstLimit)));

  const anyCrit = VARIABLE_ORDER.some((k) => limitExcess(k, r[k]) >= 1);
  const anyWarn = VARIABLE_ORDER.some((k) => limitExcess(k, r[k]) > 0);

  let condition: Condition = 'normal';
  if (anomalyScore >= model.anomalyAt || anyCrit) condition = 'anomalia';
  else if (anomalyScore >= model.warnAt || anyWarn) condition = 'atencao';

  return { anomalyScore, healthScore, condition, deviations };
}

export function makeSample(
  model: DetectorModel,
  scenario: ScenarioId,
  t: number,
  severity: number,
  smoothedPrev: number | null,
  date = new Date(),
): Sample {
  const r = generateReadings(scenario, t, severity);
  const e = evaluate(model, r, smoothedPrev);
  return {
    ...r,
    ...e,
    t,
    time: date.toLocaleTimeString('pt-BR', { hour12: false }),
  };
}

/* ------------------------------------------------------------------ */
/* Hipóteses de causa — regras operacionais que complementam o modelo. */
/* O Isolation Forest indica QUE algo está diferente, não O QUE é.      */
/* ------------------------------------------------------------------ */

interface Hypothesis {
  title: string;
  detail: string;
  action: string;
  component: ComponentId | null;
}

export function diagnose(s: Sample): Hypothesis {
  const V = VARIABLES;
  const dT = s.temperature - V.temperature.nominal;
  const dQ = V.flow.nominal - s.flow;
  const dV = s.vibration - V.vibration.nominal;
  const dP = V.pressure.nominal - s.pressure;
  const dW = V.power.nominal - s.power;

  if (dP > 1.2) {
    return {
      title: 'Queda de pressão na rede',
      detail: 'Pressão abaixo do esperado com o compressor em carga plena contínua.',
      action: 'Verificar vazamentos na linha de 40 bar e nas conexões das sopradoras (detector ultrassônico).',
      component: 'piping',
    };
  }
  if (dQ >= 9 && dW > 1.1) {
    return {
      title: 'Restrição na admissão de ar',
      detail: 'Queda de vazão acompanhada de redução de potência consumida indica perda de carga na sucção.',
      action: 'Inspecionar o diferencial de pressão e substituir o elemento do filtro de admissão.',
      component: 'intake',
    };
  }
  if (dV > 1.2 && dQ < 8) {
    return {
      title: 'Vibração elevada no acionamento',
      detail: 'Vibração acima do padrão sem perda de vazão associada.',
      action: 'Inspecionar alinhamento das polias, tensão e estado das correias e ruído dos mancais.',
      component: 'belt',
    };
  }
  if (dQ < 9 && dT > 6) {
    return {
      title: 'Temperatura elevada com vazão normal',
      detail: 'Aumento de temperatura sem perda de capacidade sugere troca térmica reduzida.',
      action: 'Inspecionar e limpar as aletas do cooler e verificar o funcionamento dos ventiladores.',
      component: 'cooler',
    };
  }
  if (dQ >= 9 && dT / Math.max(dQ, 1) > 0.7 && dV > 0.6) {
    return {
      title: 'Perda de vazão com aquecimento',
      detail: 'Queda de vazão acompanhada de aumento acentuado de temperatura e vibração.',
      action: 'Verificar temperatura por cabeçote e inspecionar as válvulas do 2º estágio.',
      component: 'stage2',
    };
  }
  if (dQ >= 9) {
    return {
      title: 'Perda gradual de vazão',
      detail: 'Vazão abaixo do esperado com aquecimento moderado, compatível com passagem de ar no pistão.',
      action: 'Consultar a tendência do sensor de rod drop e programar inspeção de anéis e rider band.',
      component: 'stage1',
    };
  }
  return {
    title: 'Comportamento fora do padrão',
    detail: 'Combinação atípica de variáveis identificada pelo modelo.',
    action: 'Acompanhar a tendência e conferir a instrumentação local.',
    component: null,
  };
}

export function makeAlert(s: Sample): Alert | null {
  if (s.condition === 'normal') return null;
  const h = diagnose(s);
  return {
    id: `${s.t}-${s.condition}`,
    time: s.time,
    level: s.condition,
    ...h,
  };
}
