import React from 'react';
import { Database, Cpu, LayoutDashboard, Radio, ShieldCheck, Leaf, Users, Layers } from 'lucide-react';

export const ArchitectureTab: React.FC = () => {
  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Title */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Layers className="h-5 w-5 text-cyan-400" />
          Arquitetura Modular do TwinPredictor & Metodologia
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Conforme fundamentado em Simões (2026) e Reis Junior et al. (2026), o gêmeo digital é estruturado em um fluxo modular de 4 camadas: Sensoriamento/Geração &rarr; Transmissão e Armazenamento &rarr; Inteligência Artificial &rarr; Painel de Apoio à Decisão.
        </p>
      </div>

      {/* 4 Layers Flowchart */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Layer 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Camada 1</span>
              <Radio className="h-4 w-4 text-cyan-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-200 mb-1">Geração & Coleta</h3>
            <p className="text-xs text-slate-400 mb-2">
              Simulação de 6 grandezas com relações físicas acopladas e ruído gaussiano (Fase de Proposta).
            </p>
            <ul className="text-[11px] text-slate-400 space-y-1">
              <li>&bull; Temperatura (°C)</li>
              <li>&bull; Pressão da Linha (bar)</li>
              <li>&bull; Vazão de Ar (m³/min)</li>
              <li>&bull; Vibração Mancal (mm/s RMS)</li>
              <li>&bull; Corrente do Motor (A)</li>
              <li>&bull; Potência Consumida (kW)</li>
            </ul>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
            Stack: NumPy &bull; Pandas &bull; Python
          </div>
        </div>

        {/* Layer 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Camada 2</span>
              <Database className="h-4 w-4 text-cyan-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-200 mb-1">Transmissão & BD</h3>
            <p className="text-xs text-slate-400 mb-2">
              Persistência relacional de telemetria histórica e fila de eventos operacionais.
            </p>
            <ul className="text-[11px] text-slate-400 space-y-1">
              <li>&bull; Amostragem a cada 5 segundos</li>
              <li>&bull; Janela deslizante de 60 minutos</li>
              <li>&bull; SQLite / SQL Relacional</li>
              <li>&bull; Preparado para broker MQTT industrial</li>
            </ul>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
            Stack: SQLite &bull; Python SQL &bull; IoT Buffer
          </div>
        </div>

        {/* Layer 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Camada 3</span>
              <Cpu className="h-4 w-4 text-cyan-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-200 mb-1">Processamento IA</h3>
            <p className="text-xs text-slate-400 mb-2">
              Detecção não supervisionada de anomalias sem necessidade de catálogo prévio de falhas rotuladas.
            </p>
            <ul className="text-[11px] text-slate-400 space-y-1">
              <li>&bull; Algoritmo Isolation Forest</li>
              <li>&bull; Contaminação ajustada = 0.05</li>
              <li>&bull; Cálculo do Health Score (0-100%)</li>
              <li>&bull; Níveis: Normal, Atenção, Anomalia</li>
            </ul>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
            Stack: Scikit-Learn &bull; Isolation Forest
          </div>
        </div>

        {/* Layer 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Camada 4</span>
              <LayoutDashboard className="h-4 w-4 text-cyan-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-200 mb-1">Painel & Decisão</h3>
            <p className="text-xs text-slate-400 mb-2">
              Dashboard interativo com visão esquemática, telemetria em tempo real e recomendações.
            </p>
            <ul className="text-[11px] text-slate-400 space-y-1">
              <li>&bull; Indicador Health Score sintético</li>
              <li>&bull; Histórico e exportação de alertas</li>
              <li>&bull; Interface para técnicos Valgroup</li>
              <li>&bull; Operação em modo somente-leitura</li>
            </ul>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
            Stack: Streamlit / React Web
          </div>
        </div>
      </div>

      {/* Norms and Impact Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Segurança e Normas Técnicas */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase mb-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Segurança & Normas Industriais</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            O TwinPredictor opera em <strong>modo somente leitura</strong>, sem atuação automática que substitua os sistemas de intertravamento de segurança de fábrica.
          </p>
          <div className="space-y-1.5 text-[11px]">
            <div className="p-2 bg-slate-950 rounded border border-slate-800">
              <strong className="text-slate-200">ISO 17359 & ISO 13374-1:</strong>
              <p className="text-slate-400">Diretrizes de monitoramento de condição e processamento de dados de maquinário rotativo.</p>
            </div>
            <div className="p-2 bg-slate-950 rounded border border-slate-800">
              <strong className="text-slate-200">Série IEC 62443:</strong>
              <p className="text-slate-400">Segurança cibernética em redes e sistemas de controle e automação industrial (IACS).</p>
            </div>
          </div>
        </div>

        {/* Impacto Ambiental e Eficiência */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase mb-2">
            <Leaf className="h-4 w-4" />
            <span>Impacto Ambiental & Eficiência</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            Conforme apontado por <strong>Sarkar (2025)</strong>, compressores degradados operam fora do ponto de rendimento ótimo, desperdiçando de 15% a 30% mais energia elétrica.
          </p>
          <div className="p-2.5 bg-slate-950 rounded border border-slate-800 text-[11px] space-y-1">
            <span className="text-emerald-400 font-bold block">Alinhamento ESG Valgroup:</span>
            <p className="text-slate-400">
              A detecção antecipada de anomalias (como vazamentos na rede e filtros entupidos) previne desperdício de eletricidade e reduz descarte prematuro de óleo e componentes.
            </p>
          </div>
        </div>

        {/* Impacto Social e Apoio Humano */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase mb-2">
            <Users className="h-4 w-4" />
            <span>Impacto Social & Equipe Humana</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-3">
            O gêmeo digital não substitui o engenheiro ou técnico de manutenção da Valgroup; a ferramenta sintetiza telemetria para dar suporte à tomada de decisão humana informada.
          </p>
          <div className="p-2.5 bg-slate-950 rounded border border-slate-800 text-[11px] space-y-1">
            <span className="text-purple-400 font-bold block">Segurança Operacional no Chão de Fábrica:</span>
            <p className="text-slate-400">
              Evita intervenções emergenciais sob pressão de parada de fábrica, reduzindo riscos de acidentes em vasos de pressão e circuitos elétricos de 380V.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
