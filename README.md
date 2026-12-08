# TwinPredictor — Gêmeo Digital para Manutenção Preditiva (Valgroup)

Protótipo visual interativo do projeto **TwinPredictor**, voltado ao monitoramento de condição e apoio à manutenção preditiva de compressores de ar industriais na **Valgroup**, tendo como ativo de referência o compressor a pistão de alta pressão isento de óleo **Atlas Copco ZP 55** (40 bar(e), 310 m³/h, 55 kW — aplicação em sopro de PET).

> **Nota metodológica:** Esta aplicação representa um protótipo conceitual alimentado por **dados simulados fisicamente coerentes**, operando em **modo somente leitura** como ferramenta de apoio à decisão para a equipe de manutenção.

---

## Escopo representado no protótipo

1. **Modelo 3D interativo (Three.js):**
   - Representação tridimensional aberta inspirada no **Atlas Copco ZP 55** (base skid, cárter horizontal balanceado, cilindros de 1º e 2º estágio isentos de óleo, vasos de pulsação, filtro de admissão, motor elétrico IE3 de 55 kW, transmissão por correias com proteção em grade, duplo cooler a ar superior, tubulação e controlador).
   - Destaque visual automático do subsistema associado a desvios operacionais, tags 3D ancoradas aos pontos de medição e inspeção interativa por clique/órbita.

2. **Simulação das 6 grandezas de escopo:**
   - Temperatura de descarga (`°C`), Pressão de descarga (`bar`), Vazão FAD (`m³/h`), Vibração do cárter (`mm/s`), Corrente elétrica (`A`) e Potência ativa (`kW`).
   - Cenários simulados: operação normal, falha de válvula do 2º estágio, desgaste de anéis / rider band (rod drop), incrustação do cooler a ar, obstrução do filtro de admissão, desgaste no acionamento e vazamento na rede de 40 bar.

3. **Detecção não supervisionada com Isolation Forest:**
   - Implementação real do algoritmo **Isolation Forest** (Liu, Ting & Zhou, 2008) treinada em regime normal no navegador sobre as 6 variáveis padronizadas.
   - Indicador sintético **Health Score (0–100)**, classificação em três níveis (**Normal**, **Atenção**, **Anomalia**) e regras operacionais complementares para hipótese diagnóstica.

4. **Documentação metodológica integrada (`Sobre o projeto`):**
   - Arquitetura modular em 4 camadas, protocolo de avaliação experimental (sem métricas artificiais pré-fixadas) e roteiro progressivo de maturidade industrial conforme normas **ISO 17359**, **ISO 13374-1** e **IEC 62443**.

---

## Como executar

```bash
npm install
npm run dev
```

O protótipo anterior (2D) foi preservado como histórico na pasta `legacy/`.
