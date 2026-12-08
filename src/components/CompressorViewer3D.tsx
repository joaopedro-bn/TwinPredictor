import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Eye, EyeOff, RotateCw, X } from 'lucide-react';
import { COMPONENTS } from '../sim/components';
import {
  EQUIPMENT,
  formatValue,
  VARIABLE_ORDER,
  VARIABLES,
  variableStatus,
} from '../sim/compressor';
import { CompressorScene } from '../three/CompressorScene';
import type { ComponentId, Condition, Sample, VariableKey } from '../types';

interface CompressorViewer3DProps {
  sample: Sample;
  isPlaying: boolean;
  alertComponent: ComponentId | null;
  selectedComponent: ComponentId | null;
  onSelectComponent: (id: ComponentId | null) => void;
  selectedVariable: VariableKey;
  onSelectVariable: (key: VariableKey) => void;
}

const CONDITION_PANEL_TEXT: Record<Condition, string> = {
  normal: 'NORMAL',
  atencao: 'ATENÇÃO',
  anomalia: 'ANOMALIA',
};

const QUICK_PARTS: ComponentId[] = [
  'cooler',
  'intake',
  'stage1',
  'stage2',
  'crankcase',
  'belt',
  'motor',
  'piping',
];

export const CompressorViewer3D: React.FC<CompressorViewer3DProps> = ({
  sample,
  isPlaying,
  alertComponent,
  selectedComponent,
  onSelectComponent,
  selectedVariable,
  onSelectVariable,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CompressorScene | null>(null);
  const labelRefs = useRef<Partial<Record<VariableKey, HTMLDivElement | null>>>({});

  const [hoveredComponent, setHoveredComponent] = useState<ComponentId | null>(null);
  const [showSensors, setShowSensors] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  const onSelectRef = useRef(onSelectComponent);
  useEffect(() => {
    onSelectRef.current = onSelectComponent;
  }, [onSelectComponent]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new CompressorScene(el, {
      onHover: (id) => setHoveredComponent(id),
      onSelect: (id) => {
        setAutoRotate(false);
        onSelectRef.current(id);
      },
    });
    sceneRef.current = scene;

    for (const k of VARIABLE_ORDER) {
      const node = labelRefs.current[k];
      if (node) scene.setLabel(k, node);
    }

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Sincroniza estado operacional com a cena 3D
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.setState({
      alertComponent,
      level: sample.condition,
      selected: selectedComponent,
      vibration: sample.vibration,
      running: isPlaying,
      panel: {
        pressure: formatValue('pressure', sample.pressure),
        status: CONDITION_PANEL_TEXT[sample.condition],
      },
    });
  }, [alertComponent, sample, selectedComponent, isPlaying]);

  // Foca suavemente o componente selecionado
  useEffect(() => {
    sceneRef.current?.focus(selectedComponent);
  }, [selectedComponent]);

  const handleToggleRotate = () => {
    const next = !autoRotate;
    setAutoRotate(next);
    sceneRef.current?.setAutoRotate(next);
  };

  const handleResetCamera = () => {
    onSelectComponent(null);
    sceneRef.current?.resetView();
  };

  const activeInfo = selectedComponent
    ? COMPONENTS[selectedComponent]
    : hoveredComponent
      ? COMPONENTS[hoveredComponent]
      : null;

  return (
    <div className="bg-surface border border-line rounded-xl overflow-hidden flex flex-col h-full">
      {/* Cabeçalho do visualizador */}
      <div className="px-4 py-3 border-b border-line-soft flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">
              Modelo 3D de referência · {EQUIPMENT.manufacturer} {EQUIPMENT.model}
            </h2>
            <span className="text-[11px] font-mono text-muted px-1.5 py-0.5 rounded bg-page border border-line">
              {EQUIPMENT.tag}
            </span>
          </div>
          <p className="text-xs text-muted">
            {EQUIPMENT.type} · {EQUIPMENT.capacity} · {EQUIPMENT.motor}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSensors((s) => !s)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              showSensors
                ? 'bg-page text-ink border-line'
                : 'bg-surface text-muted border-line hover:text-ink'
            }`}
            title="Mostrar ou ocultar tags dos sensores sobre o modelo 3D"
          >
            {showSensors ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Sensores</span>
          </button>
          <button
            type="button"
            onClick={handleToggleRotate}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              autoRotate
                ? 'bg-accent-soft text-accent border-accent/30'
                : 'bg-surface text-muted border-line hover:text-ink'
            }`}
            title="Rotação automática da câmera"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Girar</span>
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            className="px-2.5 py-1 rounded-md text-xs font-medium border border-line bg-surface text-muted hover:text-ink transition-colors flex items-center gap-1.5"
            title="Restaurar enquadramento padrão"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Enquadrar</span>
          </button>
        </div>
      </div>

      {/* Área Three.js */}
      <div className="relative flex-1 min-h-[390px] sm:min-h-[430px] viewer-bg select-none overflow-hidden">
        <div ref={mountRef} className="absolute inset-0" />

        {/* Tags 3D ancoradas aos pontos de medição */}
        {VARIABLE_ORDER.map((key) => {
          const meta = VARIABLES[key];
          const val = sample[key];
          const st = variableStatus(key, val);
          const isSelected = selectedVariable === key;

          const dotClass =
            st === 'anomalia'
              ? 'bg-crit'
              : st === 'atencao'
                ? 'bg-warn'
                : 'bg-ok';

          const borderClass =
            st === 'anomalia'
              ? 'border-crit/60 bg-crit-soft/95 text-crit'
              : st === 'atencao'
                ? 'border-warn/60 bg-warn-soft/95 text-warn'
                : isSelected
                  ? 'border-accent bg-surface/95 text-ink ring-2 ring-accent/15'
                  : 'border-line bg-surface/92 text-ink';

          return (
            <div
              key={key}
              ref={(node) => {
                labelRefs.current[key] = node;
                sceneRef.current?.setLabel(key, node);
              }}
              className={`absolute top-0 left-0 z-10 pointer-events-auto transition-opacity duration-150 ${
                showSensors ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
              style={{ willChange: 'transform' }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoRotate(false);
                  sceneRef.current?.setAutoRotate(false);
                  onSelectVariable(key);
                  onSelectComponent(meta.component);
                }}
                className={`group -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md border shadow-xs backdrop-blur-xs flex items-center gap-1.5 text-[11px] transition-all hover:border-accent ${borderClass}`}
                title={`${meta.tag} · ${meta.label}: ${formatValue(key, val)} ${meta.unit}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
                <span className="font-mono font-semibold text-[10px]">{meta.tag}</span>
                {(isSelected || st !== 'normal') && (
                  <span className="font-mono font-semibold num border-l border-current/15 pl-1.5">
                    {formatValue(key, val)} {meta.unit}
                  </span>
                )}
              </button>
            </div>
          );
        })}

        {/* Barra flutuante de inspeção de componente (quando hover ou selecionado) */}
        {activeInfo && (
          <div className="absolute left-3 right-3 bottom-3 z-20 pointer-events-auto">
            <div className="bg-surface/95 backdrop-blur border border-line rounded-lg px-3.5 py-2.5 shadow-sm flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-ink">{activeInfo.name}</span>
                  {alertComponent === activeInfo.id && sample.condition !== 'normal' && (
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        sample.condition === 'anomalia'
                          ? 'bg-crit-soft text-crit'
                          : 'bg-warn-soft text-warn'
                      }`}
                    >
                      Componente associado ao alerta
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted mt-0.5">{activeInfo.description}</p>
              </div>
              {selectedComponent && (
                <button
                  type="button"
                  onClick={() => onSelectComponent(null)}
                  className="p-1 rounded text-muted hover:text-ink hover:bg-page shrink-0"
                  title="Fechar seleção"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Rodapé com atalhos de subsistemas */}
      <div className="px-4 py-2.5 border-t border-line-soft bg-page/45 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-muted mr-1">Subsistemas:</span>
          {QUICK_PARTS.map((id) => {
            const isSel = selectedComponent === id;
            const isAlert = alertComponent === id && sample.condition !== 'normal';
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  sceneRef.current?.setAutoRotate(false);
                  onSelectComponent(isSel ? null : id);
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
                  isAlert
                    ? sample.condition === 'anomalia'
                      ? 'bg-crit-soft text-crit border-crit/40'
                      : 'bg-warn-soft text-warn border-warn/40'
                    : isSel
                      ? 'bg-accent text-white border-accent'
                      : 'bg-surface text-ink-2 border-line hover:border-accent/50 hover:text-ink'
                }`}
              >
                {COMPONENTS[id].name}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-subtle hidden xl:inline">
          Arraste para orbitar · Roda do mouse para zoom
        </span>
      </div>
    </div>
  );
};
