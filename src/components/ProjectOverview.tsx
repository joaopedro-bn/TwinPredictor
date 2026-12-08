import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EQUIPMENT, VARIABLE_ORDER, VARIABLES } from '../sim/compressor';

interface ProjectOverviewProps {
  onBackToMonitoring: () => void;
}

const LAYERS = [
  {
    step: '01',
    title: 'Geração e coleta',
    summary:
      'Geração de séries sintéticas fisicamente coerentes das 6 grandezas acopladas em regime nominal e em cenários de degradação.',
    stack: 'Atual: Python (NumPy · Pandas) · Futuro: Sensores IoT / CLP',
  },
  {
    step: '02',
    title: 'Transmissão e armazenamento',
    summary:
      'Persistência estruturada das leituras temporais e dos eventos operacionais, isolando a camada de dados da interface.',
    stack: 'Atual: SQLite · Futuro: PostgreSQL / barramento industrial',
  },
  {
    step: '03',
    title: 'Detecção de anomalias',
    summary:
      'Modelo não supervisionado Isolation Forest aplicado às 6 variáveis simultâneas, complementado por regras operacionais e pelo Health Score.',
    stack: 'Scikit-learn · Isolation Forest (Liu, Ting & Zhou, 2008)',
  },
  {
    step: '04',
    title: 'Visualização e apoio à decisão',
    summary:
      'Painel com representação 3D do equipamento, indicadores operacionais, níveis Normal / Atenção / Anomalia e histórico de alertas.',
    stack: 'Protótipo: React + Three.js / Streamlit · Somente leitura',
  },
];

const EVALUATION_PROTOCOL = [
  {
    metric: 'Coerência física dos dados',
    detail:
      'Verificação da integridade dos registros simulados e das relações eletromecânicas e termodinâmicas entre as 6 grandezas em cada cenário.',
  },
  {
    metric: 'Precisão, Recall, F1-score e Falsos Positivos',
    detail:
      'Avaliação do Isolation Forest em conjunto de teste separado do ajuste, comparando as saídas com os cenários conhecidos sem fixar taxas prévias de acerto.',
  },
  {
    metric: 'Verificação do Health Score',
    detail:
      'Teste determinístico com vetores de entrada conhecidos após a definição da fórmula, sintetizando a condição estimada sem equivaler a vida útil restante.',
  },
  {
    metric: 'Teste de integração ponta a ponta',
    detail:
      'Auditoria da correspondência exata entre os dados gerados, armazenados, processados pelo modelo e apresentados ao profissional de manutenção.',
  },
];

const ROADMAP = [
  {
    phase: 'Etapa 1 · Fase atual',
    title: 'Modelo virtual com dados simulados',
    status: 'Em desenvolvimento',
    active: true,
    description:
      'Construção e validação funcional do fluxo modular utilizando cenários simulados baseados nos modos típicos de falha do compressor, sem dependência inicial de acesso à rede industrial.',
  },
  {
    phase: 'Etapa 2 · Próximo passo',
    title: 'Validação com dados históricos e especialistas',
    status: 'Planejado',
    active: false,
    description:
      'Calibração dos limiares operacionais junto à equipe de manutenção da Valgroup e avaliação do modelo com registros reais do equipamento.',
  },
  {
    phase: 'Etapa 3 · Implantação progressiva',
    title: 'Piloto em tempo real (somente leitura) e expansão',
    status: 'Visão futura',
    active: false,
    description:
      'Espelhamento contínuo em modo estritamente de leitura, atendendo políticas de cibersegurança (IEC 62443), com possibilidade de expansão para outros compressores e utilidades.',
  },
];

export const ProjectOverview: React.FC<ProjectOverviewProps> = ({ onBackToMonitoring }) => {
  return (
    <div className="space-y-6 fade-in">
      {/* 1. Síntese do projeto + ativo de referência */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-surface border border-line rounded-xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
              Proposta conceitual · Valgroup
            </span>
            <h1 className="text-xl font-semibold text-ink tracking-tight mt-1">
              TwinPredictor: Gêmeo Digital para Manutenção Preditiva de Compressores de Ar
            </h1>
            <p className="text-sm text-ink-2 mt-3 leading-relaxed">
              Na indústria de transformação, sopro de PET e reciclagem de plásticos, os compressores de ar são utilidades críticas: falhas inesperadas provocam paradas não planejadas, perda de produção e aumento do consumo específico de energia. O <strong>TwinPredictor</strong> propõe um protótipo modular capaz de identificar desvios multivariados em relação ao comportamento esperado do equipamento antes da falha funcional.
            </p>
            <p className="text-sm text-muted mt-2.5 leading-relaxed">
              Como não há conexão com dados da planta nesta fase, adota-se a simulação fisicamente coerente como decisão metodológica. O sistema atua exclusivamente como <strong>ferramenta de apoio à decisão</strong>, sem intervir no controle local do compressor — mantendo a interpretação técnica sob responsabilidade da equipe de manutenção.
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-line-soft flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="px-2 py-0.5 rounded bg-page border border-line font-mono text-[11px]">
                ISO 17359 · Monitoramento de condição
              </span>
              <span className="px-2 py-0.5 rounded bg-page border border-line font-mono text-[11px]">
                ISO 13374-1 · Processamento e apresentação
              </span>
              <span className="px-2 py-0.5 rounded bg-page border border-line font-mono text-[11px]">
                IEC 62443 · Segurança e modo somente leitura
              </span>
            </div>

            <button
              type="button"
              onClick={onBackToMonitoring}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              <span>Abrir painel 3D interativo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Ficha técnica do equipamento de referência */}
        <div className="lg:col-span-4 bg-surface border border-line rounded-xl p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Equipamento de referência
          </span>
          <h2 className="text-base font-semibold text-ink mt-1">
            {EQUIPMENT.manufacturer} {EQUIPMENT.model}
          </h2>
          <p className="text-xs text-muted mt-0.5">{EQUIPMENT.application}</p>

          <dl className="mt-4 divide-y divide-line-soft text-xs">
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-muted">Tipo construtivo</dt>
              <dd className="text-ink font-medium text-right">Pistão 2 estágios · Isento de óleo</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-muted">Refrigeração</dt>
              <dd className="text-ink font-medium text-right">Resfriado a ar (sem torre de água)</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-muted">Pressão nominal</dt>
              <dd className="text-ink font-mono font-medium num">{EQUIPMENT.pressure}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-muted">Capacidade (FAD)</dt>
              <dd className="text-ink font-mono font-medium num">{EQUIPMENT.capacity}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-muted">Acionamento</dt>
              <dd className="text-ink font-mono font-medium num">{EQUIPMENT.motor}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-muted">Dimensões (C × L × A)</dt>
              <dd className="text-ink font-mono font-medium num">{EQUIPMENT.dimensions}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. Arquitetura modular em 4 camadas */}
      <section className="bg-surface border border-line rounded-xl p-6">
        <div className="max-w-3xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Arquitetura em camadas
          </span>
          <h2 className="text-base font-semibold text-ink mt-1">
            Fluxo modular de coleta, armazenamento, análise e visualização
          </h2>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            Estruturada conforme Simões (2026) e Reis Junior et al. (2026), permitindo substituir futuramente o gerador de dados simulados por sensores reais sem reescrever os módulos de análise e interface.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4">
          {LAYERS.map((layer) => (
            <div
              key={layer.step}
              className="rounded-lg border border-line bg-page/45 p-4 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-accent">
                  Camada {layer.step}
                </span>
                <h3 className="text-sm font-semibold text-ink mt-1">{layer.title}</h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">{layer.summary}</p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-line text-[11px] font-mono text-ink-2">
                {layer.stack}
              </div>
            </div>
          ))}
        </div>

        {/* As 6 grandezas de escopo */}
        <div className="mt-4 pt-4 border-t border-line-soft">
          <span className="text-xs font-semibold text-ink">
            Grandezas monitoradas simultaneamente (escopo do projeto):
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-2.5">
            {VARIABLE_ORDER.map((k) => {
              const v = VARIABLES[k];
              return (
                <div
                  key={k}
                  className="px-3 py-2 rounded-lg border border-line-soft bg-surface text-xs"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                    <span>{v.tag}</span>
                    <span>{v.unit}</span>
                  </div>
                  <div className="font-medium text-ink mt-0.5">{v.short}</div>
                  <div className="text-[11px] text-subtle truncate" title={v.sensor}>
                    {v.sensor}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Como o modelo será avaliado + Roteiro de maturidade */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Avaliação metodológica sem métricas inventadas */}
        <div className="lg:col-span-7 bg-surface border border-line rounded-xl p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Metodologia e validação
          </span>
          <h2 className="text-base font-semibold text-ink mt-1">
            Como o modelo preditivo será avaliado
          </h2>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            O algoritmo <strong>Isolation Forest</strong> (Liu; Ting; Zhou, 2008) isola observações atípicas em espaço multivariado sem depender de histórico extenso de falhas rotuladas. Como o projeto está em fase de proposta, nenhuma taxa de acerto é prefixada ou simulada artificialmente — a validação seguirá quatro entregas verificáveis:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {EVALUATION_PROTOCOL.map((item, idx) => (
              <div
                key={item.metric}
                className="rounded-lg border border-line-soft bg-page/40 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-surface border border-line font-mono text-[11px] font-semibold text-ink flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <h3 className="text-xs font-semibold text-ink">{item.metric}</h3>
                </div>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Maturidade e adoção progressiva */}
        <div className="lg:col-span-5 bg-surface border border-line rounded-xl p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Nível de maturidade
          </span>
          <h2 className="text-base font-semibold text-ink mt-1">
            Evolução até o gêmeo digital integrado
          </h2>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            A implantação industrial é planejada em etapas progressivas de baixo risco operacional, inspirada na evolução gradual observada em casos industriais (Rolls-Royce, Siemens e Pfizer):
          </p>

          <ol className="mt-4 space-y-3">
            {ROADMAP.map((item) => (
              <li
                key={item.phase}
                className={`rounded-lg border p-3.5 ${
                  item.active
                    ? 'border-accent/40 bg-accent-soft/45'
                    : 'border-line-soft bg-page/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-ink-2">
                    {item.phase}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      item.active
                        ? 'bg-accent text-white'
                        : 'bg-surface text-muted border border-line'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="text-xs font-semibold text-ink mt-1">{item.title}</h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
