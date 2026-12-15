import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarRange,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc,
  Plus,
  Radio,
  RotateCcw,
  ShieldCheck,
  Tv,
  Video,
  X,
} from 'lucide-react';
import type { BroadcastType, Client, Episode } from '../types';
import {
  formatMalayDayDate,
  formatWeekRange,
  formatYearMonthLabel,
  shiftDateByDays,
  shiftMonth,
} from '../data/seedData';

interface ScheduleViewProps {
  episodes: Episode[];
  clients: Client[];
  onOpenEpisode: (episodeId: string) => void;
  onOpenFullForm: () => void;
  onQuickCreateEpisode: (data: {
    episodeNo: string;
    broadcastType: BroadcastType;
    title: string;
    dateMasihi: string;
    panelName: string;
    clientName: string;
  }) => Promise<void>;
}

type StatusFilter = 'all' | 'belum' | 'rakam' | 'semakan';

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  episodes,
  clients,
  onOpenEpisode,
  onOpenFullForm,
  onQuickCreateEpisode,
}) => {
  const [viewMode, setViewMode] = useState<'mingguan' | 'bulanan'>('mingguan');
  const [weekStart, setWeekStart] = useState<string>('2026-12-14');
  const [activeMonth, setActiveMonth] = useState<string>('2026-12');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Quick Add Modal state
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [quickNo, setQuickNo] = useState('Ep 129');
  const [quickType, setQuickType] = useState<BroadcastType>('LIVE');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDate, setQuickDate] = useState('2026-12-20');
  const [quickPanel, setQuickPanel] = useState('Ustaz Mohd Hariri');
  const [quickClient, setQuickClient] = useState(clients[0]?.name || 'Al Bayan');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const weekInfo = useMemo(() => formatWeekRange(weekStart), [weekStart]);

  const periodEpisodes = useMemo(() => {
    const sorted = [...episodes].sort((a, b) =>
      a.dateMasihi.localeCompare(b.dateMasihi)
    );
    if (viewMode === 'mingguan') {
      // Include episodes in active week, or if none match in this week, allow easy discovery
      return sorted.filter(
        (ep) => ep.dateMasihi >= weekInfo.start && ep.dateMasihi <= weekInfo.end
      );
    }
    return sorted.filter((ep) => ep.dateMasihi.startsWith(activeMonth));
  }, [episodes, viewMode, weekInfo, activeMonth]);

  // Metrics calculated from the full upcoming/active dataset or period
  const metrics = useMemo(() => {
    const source = periodEpisodes.length > 0 ? periodEpisodes : episodes;
    const belumCount = source.filter((e) => e.status === 'Belum Bersiaran').length;
    const rakamCount = source.filter((e) => e.status === 'Telah Rakam').length;
    const semakanCount = source.filter(
      (e) => !e.memoComplete || e.tauliahStatus === 'Belum Lengkap'
    ).length;
    return { belumCount, rakamCount, semakanCount };
  }, [periodEpisodes, episodes]);

  const displayedEpisodes = useMemo(() => {
    return periodEpisodes.filter((ep) => {
      if (statusFilter === 'belum') return ep.status === 'Belum Bersiaran';
      if (statusFilter === 'rakam') return ep.status === 'Telah Rakam';
      if (statusFilter === 'semakan') {
        return !ep.memoComplete || ep.tauliahStatus === 'Belum Lengkap';
      }
      return true;
    });
  }, [periodEpisodes, statusFilter]);

  const filterLabels: Record<Exclude<StatusFilter, 'all'>, string> = {
    belum: 'Belum Bersiaran',
    rakam: 'Telah Rakam',
    semakan: 'Perlu Semakan Dokumen',
  };

  const handlePrevPeriod = () => {
    if (viewMode === 'mingguan') {
      setWeekStart((prev) => shiftDateByDays(prev, -7));
    } else {
      setActiveMonth((prev) => shiftMonth(prev, -1));
    }
  };

  const handleNextPeriod = () => {
    if (viewMode === 'mingguan') {
      setWeekStart((prev) => shiftDateByDays(prev, 7));
    } else {
      setActiveMonth((prev) => shiftMonth(prev, 1));
    }
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setIsSubmitting(true);
    try {
      await onQuickCreateEpisode({
        episodeNo: quickNo.trim() || 'Ep Baru',
        broadcastType: quickType,
        title: quickTitle.trim(),
        dateMasihi: quickDate,
        panelName: quickPanel.trim() || 'Panel Jemputan',
        clientName: quickClient,
      });
      setQuickTitle('');
      setIsQuickModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Monthly calendar grid days
  const calendarDays = useMemo(() => {
    if (viewMode !== 'bulanan') return [];
    const [year, month] = activeMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const totalDays = lastDay.getDate();
    // Monday = 0 ... Sunday = 6
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: Array<{ dateIso: string | null; dayNum: number | null; items: Episode[] }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ dateIso: null, dayNum: null, items: [] });
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateIso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const items = periodEpisodes.filter((ep) => ep.dateMasihi === dateIso);
      cells.push({ dateIso, dayNum: d, items });
    }
    return cells;
  }, [viewMode, activeMonth, periodEpisodes]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8">
      {/* Top Header Section */}
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 lg:hidden">
            <Tv className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold text-on-surface-variant">
              Arkib Siaran — Tanyalah Ustaz Hub
            </span>
          </div>
          <h2 className="font-display text-2xl lg:text-[32px] lg:leading-[40px] font-bold text-on-surface tracking-tight">
            Jadual Siaran Tanyalah Ustaz
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Pemantauan slot siaran langsung, rakaman studio, dan status dokumen pematuhan TV3 & TV9.
          </p>
        </div>

        {/* Controls Cluster */}
        <div className="flex flex-wrap items-center gap-3">
          {/* View Switcher Toggle */}
          <div className="inline-flex items-center p-1 rounded-lg bg-surface-container-low border border-outline-variant">
            <button
              type="button"
              onClick={() => setViewMode('mingguan')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                viewMode === 'mingguan'
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Mingguan
            </button>
            <button
              type="button"
              onClick={() => setViewMode('bulanan')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                viewMode === 'bulanan'
                  ? 'bg-surface-container-high text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Bulanan
            </button>
          </div>

          {/* Date Range Picker */}
          <div className="inline-flex items-center gap-1 bg-surface-container-low border border-outline-variant rounded-lg px-2 py-1.5">
            <button
              type="button"
              onClick={handlePrevPeriod}
              aria-label={viewMode === 'mingguan' ? 'Minggu Sebelumnya' : 'Bulan Sebelumnya'}
              className="p-1 rounded hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 px-2">
              <CalendarRange className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-medium text-on-surface whitespace-nowrap tabular-nums">
                {viewMode === 'mingguan' ? weekInfo.label : formatYearMonthLabel(activeMonth)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNextPeriod}
              aria-label={viewMode === 'mingguan' ? 'Minggu Seterusnya' : 'Bulan Seterusnya'}
              className="p-1 rounded hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => setIsQuickModalOpen(true)}
            className="inline-flex items-center gap-2 bg-primary-container hover:bg-primary text-on-primary-container text-sm font-semibold px-4 py-2 rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Episod</span>
          </button>
        </div>
      </header>

      {/* 3 Metric Summary Cards */}
      <section aria-label="Ringkasan Status Siaran" className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        <button
          type="button"
          onClick={() => setStatusFilter((prev) => (prev === 'belum' ? 'all' : 'belum'))}
          className={`text-left group bg-surface-container border rounded-xl p-5 lg:p-6 transition-all duration-150 ${
            statusFilter === 'belum'
              ? 'border-primary ring-1 ring-primary/40'
              : 'border-outline-variant hover:border-primary/60'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">
                Belum Bersiaran ({metrics.belumCount})
              </p>
              <p className="font-display text-3xl font-bold text-primary mt-2 tabular-nums">
                {metrics.belumCount}
              </p>
              <p className="text-xs text-on-surface-variant mt-1">
                {viewMode === 'mingguan' ? 'Dijadualkan minggu ini' : 'Dijadualkan bulan ini'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-primary-container/15 border border-primary-container/30 flex items-center justify-center text-primary shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter((prev) => (prev === 'rakam' ? 'all' : 'rakam'))}
          className={`text-left group bg-surface-container border rounded-xl p-5 lg:p-6 transition-all duration-150 ${
            statusFilter === 'rakam'
              ? 'border-tertiary ring-1 ring-tertiary/40'
              : 'border-outline-variant hover:border-tertiary/60'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">
                Telah Rakam ({metrics.rakamCount})
              </p>
              <p className="font-display text-3xl font-bold text-tertiary mt-2 tabular-nums">
                {metrics.rakamCount}
              </p>
              <p className="text-xs text-on-surface-variant mt-1">
                Sedia untuk pasca-produksi
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-tertiary-container/15 border border-tertiary-container/30 flex items-center justify-center text-tertiary shrink-0">
              <Video className="w-5 h-5" />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter((prev) => (prev === 'semakan' ? 'all' : 'semakan'))}
          className={`text-left group bg-surface-container border rounded-xl p-5 lg:p-6 transition-all duration-150 ${
            statusFilter === 'semakan'
              ? 'border-error ring-1 ring-error/40'
              : 'border-outline-variant hover:border-error/60'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-on-surface-variant">
                Perlu Semakan Dokumen ({metrics.semakanCount})
              </p>
              <p className="font-display text-3xl font-bold text-error mt-2 tabular-nums">
                {metrics.semakanCount}
              </p>
              <p className="text-xs text-on-surface-variant mt-1">
                Memo & skrip belum lengkap
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-error-container/25 border border-error/30 flex items-center justify-center text-error shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </button>
      </section>

      {/* Schedule List Header & Filter Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-xl font-semibold text-on-surface">
            {viewMode === 'mingguan'
              ? 'Senarai Jadual (Isnin – Ahad)'
              : `Kalendar Siaran (${formatYearMonthLabel(activeMonth)})`}
          </h3>
          {statusFilter !== 'all' && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-surface-container-high border border-outline-variant text-xs font-medium text-on-surface-variant">
              <span>Tapisan: {filterLabels[statusFilter]}</span>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="text-primary hover:underline font-semibold"
              >
                Reset
              </button>
            </div>
          )}
        </div>
        <span className="text-xs text-on-surface-variant tabular-nums">
          {displayedEpisodes.length} episod dipaparkan
        </span>
      </div>

      {/* Monthly Grid View when Bulanan is active */}
      {viewMode === 'bulanan' && (
        <section className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 bg-surface-container-low border-b border-outline-variant">
            {['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map((day) => (
              <div
                key={day}
                className="py-2.5 px-2 text-center text-xs font-semibold text-on-surface-variant"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-outline-variant/60">
            {calendarDays.map((cell, idx) => (
              <div
                key={idx}
                className={`min-h-[96px] p-2 ${
                  cell.dayNum ? 'bg-surface-container' : 'bg-surface-container-lowest/40'
                }`}
              >
                {cell.dayNum && (
                  <>
                    <div className="text-xs font-semibold text-on-surface-variant tabular-nums mb-1.5">
                      {cell.dayNum}
                    </div>
                    <div className="space-y-1">
                      {cell.items
                        .filter((ep) => {
                          if (statusFilter === 'belum') return ep.status === 'Belum Bersiaran';
                          if (statusFilter === 'rakam') return ep.status === 'Telah Rakam';
                          if (statusFilter === 'semakan') {
                            return !ep.memoComplete || ep.tauliahStatus === 'Belum Lengkap';
                          }
                          return true;
                        })
                        .map((ep) => (
                          <button
                            key={ep.id}
                            type="button"
                            onClick={() => onOpenEpisode(ep.id)}
                            className="w-full text-left px-2 py-1 rounded bg-surface-container-high hover:bg-surface-bright border border-outline-variant/80 transition-colors"
                          >
                            <p className="text-[11px] font-semibold text-primary truncate">
                              {ep.episodeNo} · {ep.broadcastType}
                            </p>
                            <p className="text-[11px] text-on-surface truncate">
                              {ep.title}
                            </p>
                          </button>
                        ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Schedule Cards List */}
      {displayedEpisodes.length === 0 ? (
        <div className="bg-surface-container border border-outline-variant rounded-xl p-10 text-center space-y-3">
          <Calendar className="w-10 h-10 text-on-surface-variant mx-auto" />
          <h4 className="font-display text-base font-semibold text-on-surface">
            Tiada episod dijadualkan dalam tempoh ini
          </h4>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            Cuba navigasi ke minggu 14 – 20 Dis 2026 atau tambah episod baharu ke dalam jadual siaran.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            {weekStart !== '2026-12-14' && (
              <button
                type="button"
                onClick={() => {
                  setWeekStart('2026-12-14');
                  setActiveMonth('2026-12');
                  setStatusFilter('all');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-bright transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Kembali ke Dis 2026</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenFullForm}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:bg-primary transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Episod</span>
            </button>
          </div>
        </div>
      ) : (
        <section className="space-y-4">
          {displayedEpisodes.map((ep) => {
            const formattedDay = formatMalayDayDate(ep.dateMasihi);
            const hijriShort = ep.dateHijrah.replace(/\s+\d+H$/, '');

            return (
              <article
                key={ep.id}
                onClick={() => onOpenEpisode(ep.id)}
                className="cursor-pointer bg-surface-container border border-outline-variant hover:border-primary/50 hover:bg-surface-container-high/60 rounded-xl p-5 lg:p-6 transition-all duration-150"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-outline-variant/60">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Date */}
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-base font-semibold text-on-surface tabular-nums">
                        {formattedDay}
                      </span>
                      {hijriShort && (
                        <span className="text-xs text-on-surface-variant">
                          ({hijriShort})
                        </span>
                      )}
                    </div>

                    <span className="text-outline-variant" aria-hidden="true">
                      ·
                    </span>

                    {/* Episode Number */}
                    <span className="px-2.5 py-0.5 rounded-md bg-surface-container-lowest border border-outline-variant text-xs font-semibold text-on-surface font-mono tabular-nums">
                      {ep.episodeNo}
                    </span>

                    {/* Broadcast Type */}
                    {ep.broadcastType === 'LIVE' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-error-container/30 border border-error/40 text-[11px] font-semibold text-error">
                        <Radio className="w-3.5 h-3.5" />
                        <span>LIVE</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-container-highest border border-outline-variant text-[11px] font-semibold text-on-surface-variant">
                        <Disc className="w-3.5 h-3.5" />
                        <span>
                          {ep.broadcastType}
                          {ep.recordedDate ? ` (${ep.recordedDate})` : ''}
                        </span>
                      </span>
                    )}
                  </div>

                  {/* Status Indicators */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!ep.memoComplete && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-error-container/25 border border-error/40 text-xs font-semibold text-error">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Memo Belum Lengkap</span>
                      </span>
                    )}
                    {ep.status === 'Telah Bersiaran' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-secondary-container/15 border border-secondary/30 text-xs font-semibold text-secondary">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Telah Bersiaran</span>
                      </span>
                    )}
                    {ep.status === 'Belum Bersiaran' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary-container/15 border border-primary-container/40 text-xs font-semibold text-primary">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Belum Bersiaran</span>
                      </span>
                    )}
                    {ep.status === 'Telah Rakam' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-tertiary-container/15 border border-tertiary/30 text-xs font-semibold text-tertiary">
                        <Video className="w-3.5 h-3.5" />
                        <span>Telah Rakam</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start lg:items-center">
                  <div className="lg:col-span-5">
                    <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                      Tajuk Episod
                    </p>
                    <h4 className="font-display text-lg font-semibold text-on-surface">
                      "{ep.title}"
                    </h4>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                        Panel
                      </p>
                      <div className="flex items-start gap-1.5">
                        <span className="text-sm font-medium text-on-surface">
                          {ep.panelName}
                        </span>
                        {ep.tauliahStatus === 'Tauliah Sah' && (
                          <ShieldCheck
                            className="w-4 h-4 text-secondary shrink-0 mt-0.5"
                            aria-label="Tauliah Sah"
                          />
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                        Da'i
                      </p>
                      <p className="text-sm text-on-surface">
                        {ep.daiName || '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                        Producer
                      </p>
                      <p className="text-sm text-on-surface">
                        {ep.producerName || '—'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                        Client
                      </p>
                      <span className="inline-block px-2 py-0.5 rounded bg-surface-container-highest text-xs font-semibold text-on-surface">
                        {ep.clientName || 'Dalaman'}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Quick Add Episode Modal (faithful to Jadual_Siaran__Skrin_Utama_.html) */}
      {isQuickModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-episode-modal-title"
        >
          <div className="bg-surface-container border border-outline-variant rounded-xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <h3
                id="quick-episode-modal-title"
                className="font-display text-xl font-semibold text-on-surface"
              >
                Tambah Episod Baharu
              </h3>
              <button
                type="button"
                onClick={() => setIsQuickModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form className="mt-4 space-y-4" onSubmit={handleQuickSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    No. Episod
                  </label>
                  <input
                    type="text"
                    required
                    value={quickNo}
                    onChange={(e) => setQuickNo(e.target.value)}
                    placeholder="cth: Ep 129"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Jenis Siaran
                  </label>
                  <select
                    value={quickType}
                    onChange={(e) => setQuickType(e.target.value as BroadcastType)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  >
                    <option value="LIVE">LIVE</option>
                    <option value="RECORDED">RECORDED</option>
                    <option value="REPEAT">REPEAT</option>
                    <option value="STANDBY">STANDBY</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Tarikh Siaran
                  </label>
                  <input
                    type="date"
                    required
                    value={quickDate}
                    onChange={(e) => setQuickDate(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Client Penaja
                  </label>
                  <select
                    value={quickClient}
                    onChange={(e) => setQuickClient(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  >
                    <option value="TV3">TV3 (Dalaman)</option>
                    <option value="TV9">TV9 (Dalaman)</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Nama Panelis
                </label>
                <input
                  type="text"
                  required
                  value={quickPanel}
                  onChange={(e) => setQuickPanel(e.target.value)}
                  placeholder="cth: Ustaz Mohd Hariri"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Tajuk Episod
                </label>
                <input
                  type="text"
                  required
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Masukkan tajuk episod..."
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setIsQuickModalOpen(false);
                    onOpenFullForm();
                  }}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Buka Borang Lengkap (Dalil & Memo) →
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsQuickModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-bright transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:bg-primary disabled:opacity-60 transition-colors"
                  >
                    {isSubmitting ? 'Menyimpan...' : 'Simpan Episod'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
