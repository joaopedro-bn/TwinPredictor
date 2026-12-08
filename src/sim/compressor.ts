import type { ComponentId, Readings, Scenario, ScenarioId, VariableKey } from '../types';

/**
 * Referência: Atlas Copco ZP 55 (compressor a pistão isento de óleo, alta pressão,
 * resfriado a ar). Dados do catálogo: 40 bar(e), 86 l/s (310 m³/h), motor 55 kW IE3,
 * dimensões 3621 x 2110 x 2190 mm.
 *
 * Os valores operacionais e limites abaixo são ILUSTRATIVOS, para fins de demonstração.
 * Na próxima fase devem ser definidos com a documentação técnica do fabricante
 * e com a equipe de manutenção.
 */
export const EQUIPMENT = {
  tag: 'CP-04',
  model: 'ZP 55',
  manufacturer: 'Atlas Copco',
  type: 'Compressor a pistão isento de óleo · alta pressão',
  application: 'Ar comprimido para sopro de PET',
  pressure: '40 bar(e)',
  capacity: '310 m³/h (86 l/s)',
  motor: '55 kW · IE3 · 380 V',
  dimensions: '3,62 × 2,11 × 2,19 m',
};

export type LimitDirection = 'high' | 'low';

export interface VariableMeta {
  key: VariableKey;
  label: string;
  short: string;
  unit: string;
  decimals: number;
  nominal: number;
  noise: number;
  warn: number;
  crit: number;
  direction: LimitDirection;
  tag: string;
  component: ComponentId;
  sensor: string;
}

export const VARIABLES: Record<VariableKey, VariableMeta> = {
  temperature: {
    key: 'temperature', label: 'Temperatura de descarga', short: 'Temperatura', unit: '°C', decimals: 1,
    nominal: 158, noise: 1.0, warn: 172, crit: 185, direction: 'high',
    tag: 'TT-201', component: 'stage2', sensor: 'Termopar na descarga do 2º estágio',
  },
  pressure: {
    key: 'pressure', label: 'Pressão de descarga', short: 'Pressão', unit: 'bar', decimals: 2,
    nominal: 40.0, noise: 0.12, warn: 38.0, crit: 36.5, direction: 'low',
    tag: 'PT-201', component: 'dampers', sensor: 'Transmissor de pressão no vaso de pulsação',
  },
  flow: {
    key: 'flow', label: 'Vazão (FAD)', short: 'Vazão', unit: 'm³/h', decimals: 0,
    nominal: 310, noise: 2.2, warn: 292, crit: 275, direction: 'low',
    tag: 'FT-301', component: 'piping', sensor: 'Medidor de vazão na linha de saída',
  },
  vibration: {
    key: 'vibration', label: 'Vibração do cárter', short: 'Vibração', unit: 'mm/s', decimals: 2,
    nominal: 3.2, noise: 0.12, warn: 5.0, crit: 7.0, direction: 'high',
    tag: 'VT-101', component: 'crankcase', sensor: 'Acelerômetro no cárter (RMS)',
  },
  current: {
    key: 'current', label: 'Corrente do motor', short: 'Corrente', unit: 'A', decimals: 1,
    nominal: 96.3, noise: 0.5, warn: 102, crit: 108, direction: 'high',
    tag: 'IT-001', component: 'motor', sensor: 'Transformador de corrente no painel',
  },
  power: {
    key: 'power', label: 'Potência ativa', short: 'Potência', unit: 'kW', decimals: 1,
    nominal: 54.5, noise: 0.45, warn: 58, crit: 61, direction: 'high',
    tag: 'JT-001', component: 'panel', sensor: 'Multimedidor de energia no painel',
  },
};

export const VARIABLE_ORDER: VariableKey[] = ['temperature', 'pressure', 'flow', 'vibration', 'current', 'power'];

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  normal: {
    id: 'normal',
    name: 'Operação normal',
    description: 'Compressor em carga, atendendo a demanda das sopradoras com pequenas variações.',
    expected: 'Todas as variáveis dentro da faixa esperada.',
    component: null,
  },
  valve: {
    id: 'valve',
    name: 'Falha de válvula · 2º estágio',
    description: 'Válvula de descarga do 2º estágio com vedação comprometida: o ar recircula e é recomprimido.',
    expected: 'Temperatura de descarga sobe, vazão cai e a vibração aumenta.',
    component: 'stage2',
  },
  rider: {
    id: 'rider',
    name: 'Desgaste de anéis / rider band',
    description: 'Desgaste dos anéis de PTFE e da rider band do pistão (detectável pelo sensor de rod drop).',
    expected: 'Queda gradual de vazão por passagem de ar (blow-by) e aumento moderado de temperatura.',
    component: 'stage1',
  },
  cooler: {
    id: 'cooler',
    name: 'Incrustação do cooler',
    description: 'Aletas do cooler a ar obstruídas por poeira, reduzindo a troca térmica.',
    expected: 'Temperatura sobe com vazão praticamente normal; leve aumento de potência.',
    component: 'cooler',
  },
  filter: {
    id: 'filter',
    name: 'Obstrução do filtro de admissão',
    description: 'Elemento filtrante saturado restringe a sucção do 1º estágio e reduz a densidade de aspiração.',
    expected: 'Queda de vazão acompanhada de redução de potência e corrente elétrica.',
    component: 'intake',
  },
  drive: {
    id: 'drive',
    name: 'Problema no acionamento',
    description: 'Desalinhamento de polias, correias gastas ou desgaste de mancais no conjunto motor–compressor.',
    expected: 'Vibração aumenta progressivamente, com pequeno aumento de corrente e potência.',
    component: 'belt',
  },
  leak: {
    id: 'leak',
    name: 'Vazamento na rede de 40 bar',
    description: 'Vazamento na linha de alta pressão que alimenta as sopradoras.',
    expected: 'Pressão cai e o compressor trabalha em carga plena contínua (mais potência).',
    component: 'piping',
  },
};

export const SCENARIO_ORDER: ScenarioId[] = ['normal', 'valve', 'rider', 'cooler', 'filter', 'drive', 'leak'];

/** Ruído aproximadamente gaussiano (Box–Muller). */
function gauss(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Relação elétrica: P = √3 · V · I · FP  →  I ≈ P(kW) · 1000 / (√3 · 380 · 0,86) */
const AMPS_PER_KW = 1000 / (Math.sqrt(3) * 380 * 0.86);

/**
 * Gera uma leitura das 6 grandezas para o cenário e a severidade informados.
 * severity: 0 (início da degradação) → 1 (degradação avançada).
 */
export function generateReadings(scenario: ScenarioId, t: number, severity: number): Readings {
  const V = VARIABLES;
  const n = (k: VariableKey) => gauss() * V[k].noise;

  // Variação lenta de demanda das sopradoras (±2%)
  const demand = Math.sin(t * 0.07) * 0.6 + Math.sin(t * 0.023) * 0.4;

  let temperature = V.temperature.nominal + demand * 1.2 + n('temperature');
  let pressure = V.pressure.nominal - demand * 0.15 + n('pressure');
  let flow = V.flow.nominal + demand * 3 + n('flow');
  let vibration = V.vibration.nominal + n('vibration');
  let power = V.power.nominal + demand * 0.6 + n('power');

  const s = Math.max(0, Math.min(1, severity));

  switch (scenario) {
    case 'valve':
      temperature += 30 * s;
      flow -= 35 * s;
      vibration += 2.2 * s + Math.abs(gauss()) * 0.25 * s;
      power += 1.5 * s;
      pressure -= 0.8 * s;
      break;
    case 'rider':
      flow -= 30 * s;
      temperature += 16 * s;
      vibration += 1.0 * s;
      power += 1.0 * s;
      break;
    case 'cooler':
      temperature += 28 * s;
      power += 2.5 * s;
      flow -= 3 * s;
      break;
    case 'filter':
      flow -= 34 * s;
      power -= 3.6 * s;
      temperature += 7 * s;
      pressure -= 0.6 * s;
      break;
    case 'drive':
      vibration += 4.5 * s + Math.abs(gauss()) * 0.35 * s;
      power += 3.0 * s;
      temperature += 4 * s;
      break;
    case 'leak':
      pressure -= 3.6 * s;
      flow += 6 * s;
      power += 3.6 * s;
      temperature += 6 * s;
      break;
    case 'normal':
    default:
      break;
  }

  const current = power * AMPS_PER_KW + n('current');

  return { temperature, pressure, flow, vibration, current, power };
}

/** Fração de quanto a variável ultrapassou o limite de atenção rumo ao crítico (0 = dentro, 1 = crítico). */
export function limitExcess(key: VariableKey, value: number): number {
  const m = VARIABLES[key];
  const span = Math.abs(m.crit - m.warn);
  const past = m.direction === 'high' ? value - m.warn : m.warn - value;
  return Math.max(0, past / span);
}

export function variableStatus(key: VariableKey, value: number): 'normal' | 'atencao' | 'anomalia' {
  const e = limitExcess(key, value);
  if (e >= 1) return 'anomalia';
  if (e > 0) return 'atencao';
  return 'normal';
}

export function formatValue(key: VariableKey, value: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: VARIABLES[key].decimals,
    maximumFractionDigits: VARIABLES[key].decimals,
  });
}
