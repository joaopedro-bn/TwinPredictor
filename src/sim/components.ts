import type { ComponentId } from '../types';

export interface ComponentInfo {
  id: ComponentId;
  name: string;
  description: string;
}

export const COMPONENTS: Record<ComponentId, ComponentInfo> = {
  cooler: {
    id: 'cooler',
    name: 'Cooler a ar',
    description: 'Resfria o ar entre os estágios e após a compressão. Dispensa torre e circuito de água.',
  },
  intake: {
    id: 'intake',
    name: 'Filtro e silenciador de admissão',
    description: 'Filtra o ar atmosférico na entrada do 1º estágio e atenua o ruído de sucção.',
  },
  motor: {
    id: 'motor',
    name: 'Motor elétrico IE3',
    description: 'Motor de 55 kW, baixa rotação, regime contínuo. Aciona o compressor por correias.',
  },
  belt: {
    id: 'belt',
    name: 'Transmissão por correias',
    description: 'Polias, correias e volante, protegidos por grade. Transmite a potência do motor ao virabrequim.',
  },
  crankcase: {
    id: 'crankcase',
    name: 'Cárter e cruzetas',
    description: 'Arranjo horizontal balanceado (boxer). Concentra os mancais e o ponto de medição de vibração.',
  },
  stage1: {
    id: 'stage1',
    name: 'Cilindro do 1º estágio',
    description: 'Câmara isenta de óleo com anéis de PTFE e rider band. Monitorada pelo sensor de rod drop.',
  },
  stage2: {
    id: 'stage2',
    name: 'Cilindro do 2º estágio',
    description: 'Eleva o ar até 40 bar. Suas válvulas de sucção e descarga são itens críticos de manutenção.',
  },
  dampers: {
    id: 'dampers',
    name: 'Vasos de pulsação',
    description: 'Amortecem as pulsações do escoamento geradas pelo movimento alternativo dos pistões.',
  },
  piping: {
    id: 'piping',
    name: 'Tubulação e separador',
    description: 'Linhas interestágio e de saída, com separador de condensado. Alimenta a rede de 40 bar.',
  },
  frame: {
    id: 'frame',
    name: 'Base e estrutura',
    description: 'Base com amortecedores elastoméricos — dispensa fundação especial.',
  },
  panel: {
    id: 'panel',
    name: 'Controlador',
    description: 'Controlador local da máquina. O TwinPredictor apenas lê dados — não atua sobre o compressor.',
  },
};
