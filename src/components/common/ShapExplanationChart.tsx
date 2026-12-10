import React from 'react';
import { ShapFactor } from '../../types';

interface ShapExplanationChartProps {
  factors: ShapFactor[];
  narrative: string;
}

export const ShapExplanationChart: React.FC<ShapExplanationChartProps> = ({ factors, narrative }) => {
  const maxAbs = Math.max(...factors.map((f) => Math.abs(f.contribution)), 30);

  return (
    <div className="space-y-3.5">
      <div className="p-3.5 rounded-xl bg-surface-low border border-outline-variant/60 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <span className="font-semibold text-primary">Ringkasan Explainable AI (SHAP): </span>
        {narrative}
      </div>

      <div className="space-y-2.5">
        {factors.map((factor) => {
          const widthPct = Math.min(100, Math.round((Math.abs(factor.contribution) / maxAbs) * 100));
          return (
            <div key={factor.feature} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="font-semibold text-slate-800">{factor.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{factor.value}</span>
                  <span
                    className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] ${
                      factor.positive
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-tertiary-container text-tertiary'
                    }`}
                  >
                    {factor.positive ? `+${factor.contribution}` : factor.contribution}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-low overflow-hidden border border-outline-variant/40">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    factor.positive ? 'bg-primary' : 'bg-tertiary-accent'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-primary" />
          Menaikkan Prioritas Bantuan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-tertiary-accent" />
          Menurunkan Prioritas
        </span>
      </div>
    </div>
  );
};
