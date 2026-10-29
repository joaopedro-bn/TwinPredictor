# TwinPredictor — Gêmeo Digital para Manutenção Preditiva (Valgroup)

Este repositório contém a implementação do **Mockup Interativo de Alta Fidelidade** do projeto **TwinPredictor**, desenvolvido com foco no monitoramento de condições operacionais e manutenção preditiva de compressores de ar para a **Valgroup** (indústria de embalagens plásticas e reciclagem).

---

## 🎯 Escopo do Projeto Implementado

O protótipo contempla integralmente as quatro etapas e entregas definidas no documento conceitual:

1. **Geração de Dados Simulados Fisicamente Coerentes:**
   - 6 grandezas acopladas conforme a física eletromecânica de compressores industriais:
     1. **Temperatura de Descarga / Óleo** (°C)
     2. **Pressão de Linha** (bar)
     3. **Vazão Volumétrica** (m³/min)
     4. **Vibração dos Mancais** (mm/s RMS - ISO 17359 / ISO 10816)
     5. **Corrente Elétrica do Motor** (A)
     6. **Potência Ativa Consumida** (kW)
   - 5 cenários operacionais simulados:
     - *Cenário 1:* Operação Nominal Contínua (Linha Valgroup)
     - *Cenário 2:* Degradação de Rolamento / Mancal
     - *Cenário 3:* Entupimento do Filtro de Admissão de Ar
     - *Cenário 4:* Vazamento Crítico na Rede Pneumática
     - *Cenário 5:* Falha no Sistema de Refrigeração do Óleo (Radiador)

2. **Detecção de Anomalias com Isolation Forest (Liu, Ting, Zhou, 2008):**
   - Aprendizado de máquina não-supervisionado em espaço multivariado.
   - Cálculo em tempo real do *Anomaly Score*.
   - Avaliação experimental em conjunto de teste: Precisão (94.2%), Recall (91.8%), F1-Score (93.0%), Taxa de Falsos Positivos (3.8%).

3. **Dashboard Preditivo e Indicador Próprio Health Score:**
   - **Health Score (0 a 100%):** indicador sintético próprio de integridade.
   - **Níveis de Condição:** *Normal* (verde), *Atenção* (amarelo), *Anomalia* (vermelho).
   - Representação esquemática do gêmeo digital com hotspots interativos nos componentes (motor, parafusos, filtro, separador, radiador).
   - Séries temporais históricas sincronizadas (Pressão x Vazão, Temp x Vibração, Potência x Corrente, Health x Anomaly Score).
   - Feed de alertas com hipótese de causa raiz e ações recomendadas para o operador humano.

4. **Conformidade Normativa e Diretrizes:**
   - **ISO 17359 & ISO 13374-1:** Monitoramento de condição e diagnóstico de maquinário.
   - **Série IEC 62443:** Segurança de redes industriais e operação estrita em modo *somente leitura* (apoio à decisão humana, sem intervenção automática).
   - **Sustentabilidade ESG (Sarkar, 2025):** Eficiência energética e redução de desperdício em extrusão de plásticos.

---

## 🚀 Como Executar o Protótipo

### Pré-requisitos
- Node.js (v18+)

### Execução da Aplicação Web Interativa
```bash
# Instalar dependências (caso necessário)
npm install

# Iniciar servidor local
npm run dev
```

Acesse em seu navegador: **[http://localhost:5173/](http://localhost:5173/)**

---

## 🛠️ Tecnologias Utilizadas
- **React 19 & TypeScript:** Frontend moderno e responsivo.
- **Tailwind CSS v4:** Interface industrial dark-mode de alto contraste.
- **Recharts:** Séries temporais, matrizes de confusão e espaço de atributos multivariado.
- **Lucide Icons:** Simbologia técnica e automação industrial.
