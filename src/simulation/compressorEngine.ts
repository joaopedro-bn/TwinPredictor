import type { TelemetryReading, ScenarioType, ConditionLevel, ScenarioDefinition, MaintenanceAlert } from '../types';

export const SCENARIOS: Record<ScenarioType, ScenarioDefinition> = {
  NORMAL: {
    id: 'NORMAL',
    title: 'Operação Nominal Contínua',
    category: 'Linha Valgroup - Carga Balanceada',
    description: 'Compressor de parafuso operando em ciclo estável de produção de embalagens plásticas. Todos os sensores dentro dos limites de tolerância.',
    impactSummary: 'Operação ótima. Nenhuma intervenção necessária.',
    expectedBehavior: 'Temperatura ~80°C, Pressão ~7.5 bar, Vibração < 1.8 mm/s, Health Score > 90%.'
  },
  BEARING_WEAR: {
    id: 'BEARING_WEAR',
    title: 'Degradação de Rolamento / Mancal',
    category: 'Desgaste Mecânico Progressivo',
    description: 'Fadiga prematura nos rolamentos de suporte do elemento compressor de parafuso. Provoca vibração harmônica anormal e aumento de atrito.',
    impactSummary: 'Risco de travamento do elemento compressor se não for inspecionado.',
    expectedBehavior: 'Vibração salta para >4.5 mm/s (limite ISO 17359), elevação sutil de temperatura e corrente.'
  },
  FILTER_CLOG: {
    id: 'FILTER_CLOG',
    title: 'Entupimento do Filtro de Admissão',
    category: 'Restrição de Fluxo de Ar',
    description: 'Acúmulo de partículas e resíduos atmosféricos no elemento filtrante de entrada de ar da fábrica de reciclagem.',
    impactSummary: 'Perda drástica de eficiência energética e queda na produção de ar comprimido.',
    expectedBehavior: 'Queda de vazão para <10 m³/min, aumento do vácuo de admissão e aumento do consumo específico (kW/m³).'
  },
  AIR_LEAK: {
    id: 'AIR_LEAK',
    title: 'Vazamento Crítico na Linha Pneumática',
    category: 'Perda de Pressão na Planta',
    description: 'Ruptura ou conexão frouxa na tubulação de distribuição de ar comprimido para as máquinas extrusoras Valgroup.',
    impactSummary: 'Compressor não atinge pressão de alívio e opera 100% do tempo em regime de carga máxima.',
    expectedBehavior: 'Pressão cai para ~5.8 bar, potência e corrente mantêm-se elevadas em regime contínuo.'
  },
  COOLING_FAILURE: {
    id: 'COOLING_FAILURE',
    title: 'Falha no Sistema de Refrigeração do Óleo',
    category: 'Anomalia Térmica',
    description: 'Obstrução nas aletas do trocador de calor ou baixo nível de fluido refrigerante, comprometendo a troca térmica do óleo lubrificante.',
    impactSummary: 'Risco iminente de queima de óleo e desarme térmico de emergência da máquina.',
    expectedBehavior: 'Temperatura de descarga dispara para >98°C enquanto pressão e vazão aparentam normalidade.'
  }
};

// Parâmetros nominais (Baseline)
export const NOMINAL_BASELINE = {
  temperature: 80.0, // °C
  pressure: 7.5,     // bar
  flowRate: 13.8,    // m³/min
  vibration: 1.5,    // mm/s RMS
  current: 86.0,     // A
  power: 50.0        // kW
};

// Tolerâncias operacionais (Atenção / Alarme)
export const LIMITS = {
  temperature: { normalMax: 86, warnMax: 92, critMax: 98, unit: '°C' },
  pressure:    { normalMin: 7.2, normalMax: 7.8, warnMin: 6.8, critMin: 6.2, unit: 'bar' },
  flowRate:    { normalMin: 12.5, normalMax: 15.0, warnMin: 11.0, critMin: 9.5, unit: 'm³/min' },
  vibration:   { normalMax: 2.5, warnMax: 4.0, critMax: 5.0, unit: 'mm/s RMS' }, // Conforme ISO 10816/17359
  current:     { normalMax: 92, warnMax: 98, critMax: 108, unit: 'A' },
  power:       { normalMax: 54, warnMax: 58, critMax: 65, unit: 'kW' }
};

// Gerador de leitura coerente com física industrial
export function generateReading(
  scenario: ScenarioType,
  timeIndex: number,
  severityFactor: number = 1.0 // 0.0 (início) a 1.0 (degradação plena)
): TelemetryReading {
  // Ruído gaussiano simulado
  const noise = (amplitude: number) => (Math.random() - 0.5) * 2 * amplitude;
  
  let temperature = NOMINAL_BASELINE.temperature + noise(1.2);
  let pressure = NOMINAL_BASELINE.pressure + noise(0.12);
  let flowRate = NOMINAL_BASELINE.flowRate + noise(0.25);
  let vibration = NOMINAL_BASELINE.vibration + noise(0.18);
  let power = NOMINAL_BASELINE.power + noise(1.1);

  // Injeção de desvios baseados nos modos de falha do compressor
  switch (scenario) {
    case 'BEARING_WEAR': {
      // Degradação progressiva de mancais: vibração dispara + calor de atrito
      vibration += 3.8 * severityFactor + noise(0.4);
      temperature += 9.5 * severityFactor + noise(0.8);
      power += 3.0 * severityFactor;
      break;
    }
    case 'FILTER_CLOG': {
      // Filtro entupido: vazão desaba, esforço de compressão aumenta consumo específico
      flowRate -= 4.5 * severityFactor + noise(0.2);
      power += 4.5 * severityFactor;
      temperature += 4.0 * severityFactor;
      pressure -= 0.3 * severityFactor;
      break;
    }
    case 'AIR_LEAK': {
      // Vazamento na rede: pressão cai bastante, máquina opera no limite superior de vazão
      pressure -= 1.6 * severityFactor + noise(0.15);
      flowRate += 0.8 * severityFactor;
      power += 5.5 * severityFactor; // 100% carga sem alívio
      temperature += 6.0 * severityFactor;
      break;
    }
    case 'COOLING_FAILURE': {
      // Trocador de calor sujo / sem ventilação: superaquecimento puro
      temperature += 22.0 * severityFactor + noise(1.2);
      // pequeno aumento de vibração por viscosidade degradada do óleo
      vibration += 0.9 * severityFactor;
      break;
    }
    case 'NORMAL':
    default:
      // pequenas oscilações de ciclo liga/desliga de alívio
      const cycle = Math.sin(timeIndex * 0.15);
      pressure += cycle * 0.15;
      power += cycle * 1.5;
      break;
  }

  // Relação eletromecânica física entre Potência e Corrente:
  // P = sqrt(3) * V * I * cos(phi) * eta
  // Em 380V, cos phi ~ 0.88, rendimento ~ 0.92 -> I ~ P(kW) * 1.72
  const current = power * 1.72 + noise(0.6);

  // Formatação com arredondamento coerente
  const formattedTemp = Math.round(temperature * 10) / 10;
  const formattedPressure = Math.round(pressure * 100) / 100;
  const formattedFlow = Math.round(flowRate * 10) / 10;
  const formattedVib = Math.round(vibration * 100) / 100;
  const formattedCurrent = Math.round(current * 10) / 10;
  const formattedPower = Math.round(power * 10) / 10;

  // Algoritmo Isolation Forest (Score de Anomalia multivariado)
  const { anomalyScore, isAnomaly, contributingFactors } = evaluateIsolationForest(
    formattedTemp,
    formattedPressure,
    formattedFlow,
    formattedVib,
    formattedCurrent,
    formattedPower
  );

  // Health Score (0 a 100%)
  const healthScore = calculateHealthScore(
    formattedTemp,
    formattedPressure,
    formattedFlow,
    formattedVib,
    formattedPower,
    anomalyScore
  );

  // Nível de Condição conforme escopo do projeto (Normal, Atenção, Anomalia)
  let conditionLevel: ConditionLevel = 'NORMAL';
  if (healthScore < 70 || isAnomaly || contributingFactors.length >= 2) {
    conditionLevel = 'ANOMALIA';
  } else if (healthScore < 85 || contributingFactors.length === 1 || anomalyScore < -0.15) {
    conditionLevel = 'ATENÇÃO';
  }

  const now = new Date(Date.now() - (60 - timeIndex) * 5000);
  const timestamp = now.toLocaleTimeString('pt-BR', { hour12: false });

  return {
    timestamp,
    timeIndex,
    temperature: formattedTemp,
    pressure: formattedPressure,
    flowRate: formattedFlow,
    vibration: formattedVib,
    current: formattedCurrent,
    power: formattedPower,
    healthScore,
    conditionLevel,
    anomalyScore,
    isAnomaly,
    contributingFactors
  };
}

// Avaliação Multivariada que emula o Isolation Forest (Liu, Ting, Zhou, 2008)
export function evaluateIsolationForest(
  temp: number,
  press: number,
  flow: number,
  vib: number,
  curr: number,
  pwr: number
): { anomalyScore: number; isAnomaly: boolean; contributingFactors: string[] } {
  const contributingFactors: string[] = [];

  // Normalização Z-score aproximada a partir da base histórica normal
  const zTemp = Math.abs(temp - NOMINAL_BASELINE.temperature) / 3.0;
  const zPress = Math.abs(press - NOMINAL_BASELINE.pressure) / 0.25;
  const zFlow = Math.abs(flow - NOMINAL_BASELINE.flowRate) / 0.6;
  const zVib = Math.abs(vib - NOMINAL_BASELINE.vibration) / 0.4;
  const zCurr = Math.abs(curr - NOMINAL_BASELINE.current) / 4.0;
  const zPwr = Math.abs(pwr - NOMINAL_BASELINE.power) / 2.5;

  if (zTemp > 2.5) contributingFactors.push(`Temperatura Alta (${temp}°C)`);
  if (zPress > 2.5) contributingFactors.push(`Pressão Fora da Faixa (${press} bar)`);
  if (zFlow > 2.5) contributingFactors.push(`Vazão Degradada (${flow} m³/min)`);
  if (zVib > 2.5) contributingFactors.push(`Vibração Excessiva (${vib} mm/s RMS)`);
  if (zCurr > 2.5) contributingFactors.push(`Sobrecarga Elétrica (${curr} A)`);
  if (zPwr > 2.5) contributingFactors.push(`Potência Excessiva (${pwr} kW)`);

  // Distância quadrática ponderada (Mahalanobis proxy para isolamento florestal)
  const distSq = (
    Math.pow(zTemp, 2) * 1.2 +
    Math.pow(zPress, 2) * 1.0 +
    Math.pow(zFlow, 2) * 1.0 +
    Math.pow(zVib, 2) * 1.5 + // Vibração tem alto peso para integridade mecânica
    Math.pow(zCurr, 2) * 0.8 +
    Math.pow(zPwr, 2) * 0.9
  );

  // Conversão para o formato padrão do scikit-learn IsolationForest:
  // Valores positivos (>0) são inliers (normais), valores negativos (<0) são outliers/anomalias.
  // Limiar típico de contaminação = 0.05
  const rawScore = 0.5 - (distSq / 14);
  const anomalyScore = Math.max(-1.0, Math.min(0.6, Math.round(rawScore * 100) / 100));
  const isAnomaly = anomalyScore < -0.20 || contributingFactors.length >= 2;

  return { anomalyScore, isAnomaly, contributingFactors };
}

// Cálculo do Health Score (0 a 100%) conforme definição própria do projeto TwinPredictor
export function calculateHealthScore(
  temp: number,
  press: number,
  flow: number,
  vib: number,
  pwr: number,
  anomalyScore: number
): number {
  let score = 100;

  // Penalidades de limites físicos
  if (temp > LIMITS.temperature.warnMax) score -= Math.min(25, (temp - LIMITS.temperature.warnMax) * 3);
  if (press < LIMITS.pressure.warnMin) score -= Math.min(20, (LIMITS.pressure.warnMin - press) * 18);
  if (flow < LIMITS.flowRate.warnMin) score -= Math.min(20, (LIMITS.flowRate.warnMin - flow) * 8);
  if (vib > LIMITS.vibration.warnMax) score -= Math.min(30, (vib - LIMITS.vibration.warnMax) * 12);
  if (pwr > LIMITS.power.warnMax) score -= Math.min(15, (pwr - LIMITS.power.warnMax) * 2);

  // Penalidade de isolamento IA
  if (anomalyScore < 0) {
    score -= Math.abs(anomalyScore) * 30;
  }

  return Math.max(12, Math.min(100, Math.round(score)));
}

// Histórico de Alertas Preditivos gerados para a equipe de manutenção
export function generateAlertsForReading(reading: TelemetryReading, scenario: ScenarioType): MaintenanceAlert | null {
  if (reading.conditionLevel === 'NORMAL') return null;

  let title = 'Desvio Operacional Detectado';
  let variable = 'Múltiplas variáveis';
  let measuredValue = `${reading.healthScore}%`;
  let baselineValue = '100%';
  let rootCauseHypothesis = 'Comportamento atípico identificado pelo Isolation Forest.';
  let recommendedAction = 'Inspecionar parâmetros operacionais no painel local e conferir instrumentação.';

  if (scenario === 'BEARING_WEAR' || reading.vibration > LIMITS.vibration.warnMax) {
    title = 'Vibração Anômala no Mancal do Parafuso';
    variable = 'Vibração (RMS)';
    measuredValue = `${reading.vibration} mm/s`;
    baselineValue = `< ${LIMITS.vibration.normalMax} mm/s`;
    rootCauseHypothesis = 'Desgaste incipiente ou folga de esferas/rolos nos mancais do elemento compressor (ISO 17359).';
    recommendedAction = 'Coletar análise de espectro FFT de vibração e planejar lubrificação/troca preventiva de rolamentos antes da parada de turno.';
  } else if (scenario === 'COOLING_FAILURE' || reading.temperature > LIMITS.temperature.warnMax) {
    title = 'Alerta Térmico: Temperatura de Descarga Elevada';
    variable = 'Temperatura de Descarga';
    measuredValue = `${reading.temperature} °C`;
    baselineValue = `< ${LIMITS.temperature.normalMax} °C`;
    rootCauseHypothesis = 'Baixa eficiência na troca térmica do radiador de óleo ou obstrução no circuito de fluido refrigerante.';
    recommendedAction = 'Verificar ventilação forçada, limpeza das aletas do trocador de calor e conferir nível e viscosidade do óleo ISO VG 46/68.';
  } else if (scenario === 'FILTER_CLOG' || reading.flowRate < LIMITS.flowRate.warnMin) {
    title = 'Restrição de Vazão: Perda de Eficiência Volumétrica';
    variable = 'Vazão Volumétrica';
    measuredValue = `${reading.flowRate} m³/min`;
    baselineValue = `> ${LIMITS.flowRate.normalMin} m³/min`;
    rootCauseHypothesis = 'Saturação por particulados no filtro de sucção da admissão de ar ambiente.';
    recommendedAction = 'Limpeza por ar comprimido reverso ou substituição imediata do cartucho filtrante de admissão.';
  } else if (scenario === 'AIR_LEAK' || reading.pressure < LIMITS.pressure.warnMin) {
    title = 'Subpressão na Rede de Distribuição';
    variable = 'Pressão da Linha';
    measuredValue = `${reading.pressure} bar`;
    baselineValue = `${NOMINAL_BASELINE.pressure} bar`;
    rootCauseHypothesis = 'Vazamento contínuo em ramal secundário de extrusoras ou purgador de condensado travado aberto.';
    recommendedAction = 'Realizar auditoria acústica ultrassônica nas tubulações da fábrica Valgroup para sanar vazamentos de ar.';
  }

  return {
    id: `ALT-${Date.now().toString().slice(-5)}`,
    timestamp: reading.timestamp,
    level: reading.conditionLevel,
    title,
    variable,
    measuredValue,
    baselineValue,
    rootCauseHypothesis,
    recommendedAction,
    acknowledged: false
  };
}
