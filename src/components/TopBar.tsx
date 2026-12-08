import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { EQUIPMENT } from '../sim/compressor';
import type { Condition } from '../types';

export type ActiveScreen = 'monitoring' | 'about';

interface TopBarProps {
  screen: ActiveScreen;
  onScreenChange: (s: ActiveScreen) => void;
  condition: Condition;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  speed: 1 | 2;
  onSpeedChange: (speed: 1 | 2) => void;
}

const CONDITION_BADGE: Record<Condition, { label: string; dot: string; box: string }> = {
  normal: {
    label: 'Normal',
    dot: 'bg-ok',
    box: 'bg-ok-soft text-ok border-ok/25',
  },
  atencao: {
    label: 'Atenção',
    dot: 'bg-warn',
    box: 'bg-warn-soft text-warn border-warn/25',
  },
  anomalia: {
    label: 'Anomalia',
    dot: 'bg-crit animate-pulse',
    box: 'bg-crit-soft text-crit border-crit/30',
  },
};

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  onScreenChange,
  condition,
  isPlaying,
  onTogglePlay,
  onReset,
  speed,
  onSpeedChange,
}) => {
  const badge = CONDITION_BADGE[condition];

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
        {/* Identificação do projeto */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-md bg-ink text-white flex items-center justify-center font-mono text-xs font-semibold tracking-tight shrink-0">
            TP
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink tracking-tight">TwinPredictor</span>
              <span className="hidden sm:inline-block text-[11px] font-medium text-muted px-1.5 py-0.5 rounded bg-page border border-line">
                Protótipo · Dados simulados
              </span>
            </div>
            <p className="text-xs text-muted truncate">
              Valgroup · {EQUIPMENT.tag} ({EQUIPMENT.manufacturer} {EQUIPMENT.model} · {EQUIPMENT.pressure})
            </p>
          </div>
        </div>

        {/* Navegação principal (2 telas) */}
        <nav
          aria-label="Navegação principal"
          className="flex items-center bg-page p-1 rounded-lg border border-line text-xs font-medium"
        >
          <button
            type="button"
            onClick={() => onScreenChange('monitoring')}
            className={`px-3.5 py-1.5 rounded-md transition-colors ${
              screen === 'monitoring'
                ? 'bg-surface text-ink font-semibold shadow-2xs border border-line/80'
                : 'text-muted hover:text-ink'
            }`}
          >
            Monitoramento
          </button>
          <button
            type="button"
            onClick={() => onScreenChange('about')}
            className={`px-3.5 py-1.5 rounded-md transition-colors ${
              screen === 'about'
                ? 'bg-surface text-ink font-semibold shadow-2xs border border-line/80'
                : 'text-muted hover:text-ink'
            }`}
          >
            Sobre o projeto
          </button>
        </nav>

        {/* Estado atual e controles da simulação */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${badge.box}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
            <span>{badge.label}</span>
          </div>

          <div className="flex items-center bg-page border border-line rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={onTogglePlay}
              className="px-2.5 py-1 rounded-md text-ink-2 hover:text-ink hover:bg-surface transition-colors flex items-center gap-1.5 font-medium"
              title={isPlaying ? 'Pausar aquisição simulada' : 'Retomar aquisição simulada'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isPlaying ? 'Pausar' : 'Iniciar'}</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-surface transition-colors"
              title="Reiniciar janela de simulação"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <div className="h-3.5 w-px bg-line mx-0.5" />
            {([1, 2] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                className={`px-1.5 py-0.5 rounded font-mono text-[11px] transition-colors ${
                  speed === s
                    ? 'bg-surface text-ink font-semibold shadow-2xs'
                    : 'text-muted hover:text-ink'
                }`}
                title={`Velocidade ${s}x`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
