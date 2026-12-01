import React, { useMemo } from 'react';
import { TrendingUp, PieChart, BarChart3 } from 'lucide-react';
import { AcademicPeriod } from '../../types';

export interface PeriodStatItem {
  period: AcademicPeriod;
  total: number;
  completed: number;
  scheduled: number;
  unassigned: number;
  isHighlighted?: boolean;
}

interface ActivityAnalyticsChartsProps {
  activeTab: 'seminar' | 'sidang';
  periodStats: PeriodStatItem[];
  statusCounts: {
    total: number;
    completed: number;
    scheduled: number;
    unassigned: number;
  };
  scopeLabel: string;
}

const COLORS = {
  completed: '#10b981', // Hijau (emerald-500)
  scheduled: '#3b82f6', // Biru (blue-500)
  unassigned: '#f97316', // Oranye (orange-500)
};

export const ActivityAnalyticsCharts: React.FC<ActivityAnalyticsChartsProps> = ({
  activeTab,
  periodStats,
  statusCounts,
  scopeLabel,
}) => {
  // Urutkan periode secara kronologis (terlama -> terbaru) untuk grafik tren
  const chronologicalStats = useMemo(() => {
    return [...periodStats].sort((a, b) => {
      const yearCmp = a.period.academicYear.localeCompare(b.period.academicYear);
      if (yearCmp !== 0) return yearCmp;
      if (a.period.semester === b.period.semester) return 0;
      return a.period.semester === 'Ganjil' ? -1 : 1;
    });
  }, [periodStats]);

  // ── 1. Kalkulasi SVG Trend Line Chart ──
  const trendChart = useMemo(() => {
    const width = 480;
    const height = 180;
    const padX = 36;
    const padTop = 24;
    const padBottom = 34;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const maxVal = Math.max(1, ...chronologicalStats.map((s) => s.total));
    const count = chronologicalStats.length;

    const points = chronologicalStats.map((s, idx) => {
      const x = count <= 1 ? padX + plotW / 2 : padX + (idx / (count - 1)) * plotW;
      const y = padTop + plotH - (s.total / maxVal) * plotH;
      return {
        x,
        y,
        total: s.total,
        label: `${s.period.academicYear.replace('/20', '/')} ${s.period.semester === 'Ganjil' ? 'Gjl' : 'Gnp'}`,
        fullLabel: `TA ${s.period.academicYear} ${s.period.semester}`,
        isHighlighted: s.isHighlighted,
      };
    });

    const linePath =
      points.length > 0
        ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
        : '';

    const areaPath =
      points.length > 1
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    return { width, height, padX, padTop, plotW, plotH, maxVal, points, linePath, areaPath };
  }, [chronologicalStats]);

  // ── 2. Kalkulasi SVG Donut Chart Distribusi Status ──
  const donutChart = useMemo(() => {
    const radius = 52;
    const strokeWidth = 18;
    const circumference = 2 * Math.PI * radius;
    const total = statusCounts.total;

    if (total === 0) {
      return { radius, strokeWidth, circumference, segments: [] };
    }

    const items = [
      { key: 'completed', label: 'Selesai', count: statusCounts.completed, color: COLORS.completed },
      { key: 'scheduled', label: 'Terjadwal', count: statusCounts.scheduled, color: COLORS.scheduled },
      { key: 'unassigned', label: 'Antrean', count: statusCounts.unassigned, color: COLORS.unassigned },
    ];

    let accumulatedOffset = 0;
    const segments = items
      .filter((item) => item.count > 0)
      .map((item) => {
        const fraction = item.count / total;
        const dashLength = fraction * circumference;
        const dashOffset = -accumulatedOffset;
        accumulatedOffset += dashLength;
        return {
          ...item,
          pct: Math.round(fraction * 100),
          dashArray: `${dashLength.toFixed(2)} ${(circumference - dashLength).toFixed(2)}`,
          dashOffset: dashOffset.toFixed(2),
        };
      });

    return { radius, strokeWidth, circumference, segments };
  }, [statusCounts]);

  const maxComparisonTotal = Math.max(1, ...chronologicalStats.map((s) => s.total));
  const activityLabel = activeTab === 'seminar' ? 'Seminar' : 'Sidang';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 1. Grafik Tren Jumlah Pengajuan Berdasarkan Periode Akademik */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Tren Pengajuan {activityLabel} per Periode
              </h3>
              <p className="text-[11px] text-slate-500">Perkembangan jumlah peserta antar periode akademik</p>
            </div>
          </div>
        </div>

        {chronologicalStats.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${trendChart.width} ${trendChart.height}`}
              className="w-full h-auto min-w-[300px]"
              role="img"
              aria-label={`Grafik tren pengajuan ${activityLabel}`}
            >
              <defs>
                <linearGradient id={`trendGrad-${activeTab}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={activeTab === 'seminar' ? '#10b981' : '#4f46e5'} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={activeTab === 'seminar' ? '#10b981' : '#4f46e5'} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              {[0, 0.5, 1].map((ratio, i) => {
                const y = trendChart.padTop + trendChart.plotH * (1 - ratio);
                const val = Math.round(trendChart.maxVal * ratio);
                return (
                  <g key={i}>
                    <line
                      x1={trendChart.padX}
                      y1={y}
                      x2={trendChart.padX + trendChart.plotW}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text
                      x={trendChart.padX - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-400 text-[9px] font-mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Area & Line */}
              {trendChart.areaPath && (
                <path d={trendChart.areaPath} fill={`url(#trendGrad-${activeTab})`} />
              )}
              {trendChart.points.length > 1 && (
                <path
                  d={trendChart.linePath}
                  fill="none"
                  stroke={activeTab === 'seminar' ? '#059669' : '#4f46e5'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data Points */}
              {trendChart.points.map((pt, idx) => (
                <g key={idx}>
                  <title>{`${pt.fullLabel}: ${pt.total} pengajuan`}</title>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.isHighlighted ? 5.5 : 4}
                    fill={pt.isHighlighted ? '#f97316' : activeTab === 'seminar' ? '#059669' : '#4f46e5'}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 9}
                    textAnchor="middle"
                    className="fill-slate-800 text-[10px] font-bold font-mono"
                  >
                    {pt.total}
                  </text>
                  <text
                    x={pt.x}
                    y={trendChart.padTop + trendChart.plotH + 16}
                    textAnchor="middle"
                    className={`text-[9px] font-semibold ${
                      pt.isHighlighted ? 'fill-indigo-700' : 'fill-slate-500'
                    }`}
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-slate-400">
            Belum ada data periode untuk ditampilkan.
          </div>
        )}
      </div>

      {/* 2. Grafik Distribusi Status (Selesai, Terjadwal, Antrean) */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col justify-between">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PieChart className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
              Distribusi Status {activityLabel}
            </h3>
            <p className="text-[11px] text-slate-500 truncate" title={scopeLabel}>
              {scopeLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center py-1">
          <div className="relative w-32 h-32">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={donutChart.radius}
                fill="transparent"
                stroke="#f1f5f9"
                strokeWidth={donutChart.strokeWidth}
              />
              {donutChart.segments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="70"
                  cy="70"
                  r={donutChart.radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={donutChart.strokeWidth}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                >
                  <title>{`${seg.label}: ${seg.count} (${seg.pct}%)`}</title>
                </circle>
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-xl font-extrabold text-slate-900 leading-none">{statusCounts.total}</span>
              <span className="text-[10px] font-semibold text-slate-500 mt-0.5">Total</span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mt-3 pt-3 border-t border-slate-100 text-xs">
          {[
            { label: 'Selesai', count: statusCounts.completed, dot: 'bg-emerald-500', text: 'text-emerald-700' },
            { label: 'Terjadwal', count: statusCounts.scheduled, dot: 'bg-blue-500', text: 'text-blue-700' },
            { label: 'Antrean', count: statusCounts.unassigned, dot: 'bg-orange-500', text: 'text-orange-700' },
          ].map((row) => {
            const pct = statusCounts.total > 0 ? Math.round((row.count / statusCounts.total) * 100) : 0;
            return (
              <div key={row.label} className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <span className={`w-2.5 h-2.5 rounded-full ${row.dot}`} />
                  {row.label}
                </span>
                <span className={`font-mono font-bold ${row.text}`}>
                  {row.count} <span className="text-[10px] text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Perbandingan Jumlah Pengajuan Antarperiode Akademik */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Perbandingan Antarperiode
              </h3>
              <p className="text-[11px] text-slate-500">Komposisi Selesai, Terjadwal, dan Antrean</p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 flex-1 flex flex-col justify-center">
          {chronologicalStats.length > 0 ? (
            chronologicalStats.map(({ period, total, completed, scheduled, unassigned, isHighlighted }) => {
              const completedPct = (completed / maxComparisonTotal) * 100;
              const scheduledPct = (scheduled / maxComparisonTotal) * 100;
              const unassignedPct = (unassigned / maxComparisonTotal) * 100;

              return (
                <div
                  key={`cmp-${period.id}`}
                  className={`p-2 rounded-xl transition-colors ${
                    isHighlighted ? 'bg-indigo-50/60 border border-indigo-200/70' : 'bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <span>
                        TA {period.academicYear} {period.semester}
                      </span>
                      {period.isActive && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                          Aktif
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-bold text-slate-700">{total}</span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-200/70 rounded-full overflow-hidden flex">
                    {completed > 0 && (
                      <div
                        style={{ width: `${completedPct}%` }}
                        className="bg-emerald-500 h-full transition-all"
                        title={`Selesai: ${completed}`}
                      />
                    )}
                    {scheduled > 0 && (
                      <div
                        style={{ width: `${scheduledPct}%` }}
                        className="bg-blue-500 h-full transition-all"
                        title={`Terjadwal: ${scheduled}`}
                      />
                    )}
                    {unassigned > 0 && (
                      <div
                        style={{ width: `${unassignedPct}%` }}
                        className="bg-orange-500 h-full transition-all"
                        title={`Antrean: ${unassigned}`}
                      />
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-xs text-slate-400">
              Belum ada data perbandingan periode.
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-4 text-[10px] font-semibold text-slate-600 mt-3 pt-2.5 border-t border-slate-100">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Selesai
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" /> Terjadwal
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-orange-500" /> Antrean
          </span>
        </div>
      </div>
    </div>
  );
};
