import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Database,
  Search,
  SearchX,
  Video,
  X,
} from 'lucide-react';
import type { Client, Episode } from '../types';
import { formatArchiveDate, getMonthYearLabel } from '../data/seedData';

interface ArchiveViewProps {
  episodes: Episode[];
  clients: Client[];
  initialClientFilter?: string;
  onOpenEpisode: (episodeId: string) => void;
  onShowToast: (message: string) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  episodes,
  clients,
  initialClientFilter = 'all',
  onOpenEpisode,
  onShowToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMonth, setFilterMonth] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterClient, setFilterClient] = useState(initialClientFilter);

  useEffect(() => {
    setFilterClient(initialClientFilter || 'all');
  }, [initialClientFilter]);

  const monthOptions = useMemo(() => {
    const unique = new Set<string>();
    episodes.forEach((ep) => unique.add(getMonthYearLabel(ep.dateMasihi)));
    return Array.from(unique);
  }, [episodes]);

  const clientOptions = useMemo(() => {
    const unique = new Set<string>(['TV3', 'TV9']);
    clients.forEach((c) => unique.add(c.name));
    episodes.forEach((e) => {
      if (e.clientName) unique.add(e.clientName);
    });
    return Array.from(unique);
  }, [clients, episodes]);

  const filteredEpisodes = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return [...episodes]
      .sort((a, b) => b.dateMasihi.localeCompare(a.dateMasihi))
      .filter((ep) => {
        const epMonth = getMonthYearLabel(ep.dateMasihi);
        const matchesMonth = filterMonth === 'all' || epMonth === filterMonth;
        const matchesStatus = filterStatus === 'all' || ep.status === filterStatus;
        const matchesType =
          filterType === 'all' ||
          ep.broadcastType.toLowerCase() === filterType.toLowerCase();
        const matchesClient =
          filterClient === 'all' ||
          ep.clientName.toLowerCase() === filterClient.toLowerCase();
        const searchable = [
          ep.episodeNo,
          ep.title,
          ep.panelName,
          ep.daiName,
          ep.clientName,
          ep.materialId,
          ep.producerName,
        ]
          .join(' ')
          .toLowerCase();
        const matchesQuery = !q || searchable.includes(q);
        return (
          matchesMonth &&
          matchesStatus &&
          matchesType &&
          matchesClient &&
          matchesQuery
        );
      });
  }, [episodes, searchQuery, filterMonth, filterStatus, filterType, filterClient]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    filterMonth !== 'all' ||
    filterStatus !== 'all' ||
    filterType !== 'all' ||
    filterClient !== 'all';

  const handleReset = () => {
    setSearchQuery('');
    setFilterMonth('all');
    setFilterStatus('all');
    setFilterType('all');
    setFilterClient('all');
  };

  const handleCopyMaterialId = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      onShowToast('Material ID copied to clipboard!');
    } catch {
      onShowToast('Failed to copy Material ID.');
    }
  };

  const formatTypeDisplay = (type: Episode['broadcastType']) => {
    switch (type) {
      case 'LIVE':
        return 'Live';
      case 'RECORDED':
        return 'Recorded';
      case 'REPEAT':
        return 'Repeat';
      case 'STANDBY':
        return 'Standby';
    }
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl lg:text-[32px] lg:leading-[40px] font-bold text-on-surface">
            Archive & Quick Search
          </h2>
          <p className="text-sm text-on-surface-variant">
            TV3 & TV9 broadcast database — fast lookup for episodes, panelists, clients, and Material IDs.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant bg-surface-container px-3 py-1.5 rounded-lg border border-outline-variant self-start sm:self-auto tabular-nums">
          <Database className="w-4 h-4 text-secondary shrink-0" />
          <span>
            {filteredEpisodes.length} {filteredEpisodes.length === 1 ? 'record' : 'records'} shown
          </span>
        </div>
      </header>

      {/* Wide Search Bar */}
      <section aria-label="Quick Search" className="w-full">
        <div className="relative flex items-center w-full">
          <Search className="w-5 h-5 absolute left-4 text-on-surface-variant pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic, panelist, client, or Material ID..."
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-12 pr-4 py-3.5 text-base text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
          />
        </div>
      </section>

      {/* Filter Bar */}
      <section aria-label="Record Filters" className="flex flex-wrap items-center gap-2.5">
        {/* Month/Year Filter */}
        <div className="relative">
          <select
            aria-label="Month or Year"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="appearance-none bg-surface-container border border-outline-variant hover:border-outline rounded-lg pl-4 pr-9 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">Month/Year: All</option>
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            aria-label="Broadcast Status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="appearance-none bg-surface-container border border-outline-variant hover:border-outline rounded-lg pl-4 pr-9 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">Status: All</option>
            <option value="Belum Bersiaran">Unbroadcasted</option>
            <option value="Telah Rakam">Recorded</option>
            <option value="Telah Bersiaran">Broadcasted</option>
          </select>
          <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Type Filter */}
        <div className="relative">
          <select
            aria-label="Broadcast Type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="appearance-none bg-surface-container border border-outline-variant hover:border-outline rounded-lg pl-4 pr-9 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">Type: All</option>
            <option value="LIVE">Live</option>
            <option value="RECORDED">Recorded</option>
            <option value="REPEAT">Repeat</option>
            <option value="STANDBY">Standby</option>
          </select>
          <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Client Filter */}
        <div className="relative">
          <select
            aria-label="Client"
            value={filterClient}
            onChange={(e) => setFilterClient(e.target.value)}
            className="appearance-none bg-surface-container border border-outline-variant hover:border-outline rounded-lg pl-4 pr-9 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
          >
            <option value="all">Client: All</option>
            {clientOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Reset Filter Button */}
        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-on-surface px-3 py-2 rounded-lg hover:bg-surface-container-high transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </section>

      {/* Crisp Dark Data Table */}
      <section
        aria-label="Broadcast Archive Table"
        className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th
                  scope="col"
                  className="py-3.5 px-4 text-xs font-semibold text-on-surface-variant tracking-wide whitespace-nowrap"
                >
                  Date & Ep
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-4 text-xs font-semibold text-on-surface-variant tracking-wide"
                >
                  Episode Topic
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-4 text-xs font-semibold text-on-surface-variant tracking-wide"
                >
                  Panelist & Da'i
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-4 text-xs font-semibold text-on-surface-variant tracking-wide whitespace-nowrap"
                >
                  Material ID
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-4 text-xs font-semibold text-on-surface-variant tracking-wide whitespace-nowrap"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredEpisodes.map((ep) => (
                <tr
                  key={ep.id}
                  onClick={() => onOpenEpisode(ep.id)}
                  className="cursor-pointer hover:bg-surface-container-high/60 transition-colors"
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-on-surface tabular-nums">
                      {formatArchiveDate(ep.dateMasihi)}
                    </div>
                    <div className="text-xs text-on-surface-variant tabular-nums">
                      {ep.episodeNo} · {formatTypeDisplay(ep.broadcastType)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="text-base font-semibold text-on-surface">
                      {ep.clientName ? `${ep.clientName} — ${ep.episodeNo}` : ep.episodeNo}
                    </div>
                    <div className="text-xs text-on-surface-variant line-clamp-1">
                      {ep.title}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="text-sm text-on-surface font-medium">
                      {ep.panelName}
                    </div>
                    <div className="text-xs text-on-surface-variant">
                      {ep.daiName ? `${ep.daiName} (Moderator)` : '—'}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {ep.materialId ? (
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-xs text-primary bg-surface-container-lowest px-2.5 py-1 rounded border border-outline-variant tabular-nums">
                          {ep.materialId}
                        </code>
                        <button
                          type="button"
                          onClick={(e) => handleCopyMaterialId(e, ep.materialId)}
                          title="Copy Material ID"
                          aria-label={`Copy Material ID ${ep.materialId}`}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-on-surface-variant">—</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {ep.status === 'Telah Bersiaran' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-secondary-container/20 text-secondary border border-secondary/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Broadcasted</span>
                      </span>
                    )}
                    {ep.status === 'Telah Rakam' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-tertiary-container/20 text-tertiary border border-tertiary/30">
                        <Video className="w-3.5 h-3.5" />
                        <span>Recorded</span>
                      </span>
                    )}
                    {ep.status === 'Belum Bersiaran' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-primary-container/20 text-primary border border-primary/30">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Unbroadcasted</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredEpisodes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <SearchX className="w-10 h-10 text-on-surface-variant mb-2" />
            <p className="text-base font-semibold text-on-surface">
              No records found
            </p>
            <p className="text-sm text-on-surface-variant mt-1">
              Try adjusting your search keywords or filters.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant text-xs font-semibold text-primary hover:bg-surface-bright transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
