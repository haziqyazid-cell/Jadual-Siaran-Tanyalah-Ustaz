import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  BookText,
  Check,
  Copy,
  Edit,
  ExternalLink,
  FileText,
  FolderOpen,
  Radio,
  Server,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import type { Episode, EpisodeStatus } from '../types';
import { formatMalayFullDate, STATUS_DISPLAY_LABELS } from '../data/seedData';
import { MemoPreviewModal } from './MemoPreviewModal';

interface EpisodeDetailViewProps {
  episode: Episode;
  onBack: () => void;
  onEdit: () => void;
  onDelete: (episodeId: string) => Promise<void>;
  onUpdateStatus: (episodeId: string, status: EpisodeStatus) => Promise<void>;
  onToggleMemoComplete: (episodeId: string, memoComplete: boolean) => Promise<void>;
}

export const EpisodeDetailView: React.FC<EpisodeDetailViewProps> = ({
  episode,
  onBack,
  onEdit,
  onDelete,
  onUpdateStatus,
  onToggleMemoComplete,
}) => {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isMemoOpen, setIsMemoOpen] = useState(false);

  const handleCopyId = async () => {
    if (!episode.materialId) return;
    try {
      await navigator.clipboard.writeText(episode.materialId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const statuses: EpisodeStatus[] = [
    'Belum Bersiaran',
    'Telah Rakam',
    'Telah Bersiaran',
  ];

  const hijriShort = episode.dateHijrah.replace(/\s+\d+H$/, '');
  const synopsisParagraphs = episode.synopsis
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Action & Header Bar */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            {confirmDelete ? (
              <div className="inline-flex items-center gap-2 bg-error-container/30 border border-error/40 rounded-lg px-3 py-1.5">
                <span className="text-xs font-medium text-error">
                  Delete this episode?
                </span>
                <button
                  type="button"
                  onClick={() => onDelete(episode.id)}
                  className="px-2.5 py-1 rounded bg-error text-on-error text-xs font-semibold hover:brightness-110"
                >
                  Yes, Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-1 rounded bg-surface-container-high text-xs font-medium text-on-surface"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/50 text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            )}

            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high text-sm font-medium transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Episode</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-bold text-on-surface tracking-tight">
            {episode.title}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-on-surface-variant tabular-nums">
            <span className="font-mono font-semibold text-on-surface">
              {episode.episodeNo}
            </span>
            <span className="text-outline" aria-hidden="true">
              ·
            </span>
            <span>
              {formatMalayFullDate(episode.dateMasihi)}
              {hijriShort ? ` (${hijriShort})` : ''}
            </span>
            <span className="text-outline" aria-hidden="true">
              ·
            </span>
            {episode.broadcastType === 'LIVE' ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-error-container/40 text-error border border-error/30 text-xs font-semibold">
                <Radio className="w-3.5 h-3.5" />
                <span>LIVE</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-container-high text-on-surface-variant border border-outline-variant text-xs font-semibold">
                <span>
                  {episode.broadcastType}
                  {episode.recordedDate ? ` (${episode.recordedDate})` : ''}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Interactive Status Selector */}
        <div className="pt-2">
          <div
            aria-label="Broadcast Status"
            role="group"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-surface-container-low border border-outline-variant"
          >
            {statuses.map((st) => {
              const isSelected = episode.status === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateStatus(episode.id, st)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                    isSelected
                      ? 'bg-primary-container text-on-primary-container shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {STATUS_DISPLAY_LABELS[st]}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 2-Column Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (Main) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Card 1: Synopsis & Dalil References */}
          <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-4">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-primary" />
                <h3 className="font-display text-xl font-semibold text-on-surface">
                  Synopsis & Dalil References
                </h3>
              </div>
            </div>

            <div className="space-y-4 text-base text-on-surface-variant leading-relaxed">
              {synopsisParagraphs.length > 0 ? (
                synopsisParagraphs.map((para, idx) => <p key={idx}>{para}</p>)
              ) : (
                <p className="italic text-outline">
                  No synopsis added yet. Click "Edit Episode" to add content.
                </p>
              )}
            </div>

            {/* Rujukan Dalil Box */}
            <div className="bg-surface-container-low border border-outline-variant/80 rounded-lg p-4 space-y-3">
              <p className="text-xs font-semibold text-primary tracking-wide">
                Quran & Hadith References
              </p>
              {episode.dalilReferences.length > 0 ? (
                <ul className="space-y-2.5 text-sm text-on-surface-variant">
                  {episode.dalilReferences.map((ref, i) => {
                    const colonIdx = ref.indexOf(':');
                    const hasPrefix = colonIdx > 0 && colonIdx < 48;
                    return (
                      <li key={i} className="flex items-start gap-2.5">
                        <BookText className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
                        <span>
                          {hasPrefix ? (
                            <>
                              <strong className="text-on-surface">
                                {ref.slice(0, colonIdx + 1)}
                              </strong>
                              {ref.slice(colonIdx + 1)}
                            </>
                          ) : (
                            ref
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs text-on-surface-variant italic">
                  No dalil references recorded.
                </p>
              )}
            </div>
          </section>

          {/* Card 2: Crew & Panelists */}
          <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-outline-variant/60 pb-4">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Crew & Panelists
              </h3>
            </div>

            <div className="divide-y divide-outline-variant/60">
              {/* Panelist */}
              <div className="py-3.5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    Panelist
                  </p>
                  <p className="text-base font-semibold text-on-surface mt-0.5">
                    {episode.panelName}
                  </p>
                </div>
                {episode.tauliahStatus === 'Tauliah Sah' ? (
                  <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1 rounded-md bg-secondary-container/20 text-secondary border border-secondary/30 text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Valid Tauliah</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1 rounded-md bg-error-container/25 text-error border border-error/30 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4" />
                    <span>Tauliah Incomplete</span>
                  </span>
                )}
              </div>

              {/* Da'i */}
              <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    Da'i
                  </p>
                  <p className="text-base font-semibold text-on-surface mt-0.5">
                    {episode.daiName || '—'}
                  </p>
                </div>
              </div>

              {/* Producer */}
              <div className="py-3.5 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    Producer
                  </p>
                  <p className="text-base font-semibold text-on-surface mt-0.5">
                    {episode.producerName || '—'}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column (Sidebar) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          {/* Card 1: Technical & Archive Record */}
          <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-outline-variant/60 pb-4">
              <Server className="w-5 h-5 text-primary" />
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Technical & Archive Record
              </h3>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-on-surface-variant">
                TV3 & TV9 Material ID
              </p>
              <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                <code className="text-sm text-on-surface font-mono truncate tabular-nums">
                  {episode.materialId || 'Not Assigned'}
                </code>
                {episode.materialId && (
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-primary text-xs font-semibold shrink-0 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-secondary" />
                        <span className="text-secondary">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Card 2: Client & Sponsorship Documents */}
          <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-outline-variant/60 pb-4">
              <FolderOpen className="w-5 h-5 text-primary" />
              <h3 className="font-display text-xl font-semibold text-on-surface">
                Client & Sponsorship Documents
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-on-surface-variant">
                  Client
                </p>
                <p className="text-base font-semibold text-on-surface mt-0.5">
                  {episode.clientName || 'TV3 / TV9 Internal Slot'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-on-surface-variant">
                  Deliverables
                </p>
                <p className="text-sm text-on-surface mt-0.5 leading-relaxed">
                  {episode.deliverablesNote || 'No specific deliverables noted.'}
                </p>
              </div>

              {/* PDF Attachment */}
              <div className="pt-2">
                <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-error-container/30 border border-error/30 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-error" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-on-surface break-all">
                        {episode.memoTitle || 'No Sponsorship Memo Uploaded'}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {episode.memoComplete
                          ? 'Sponsorship Memo Document · Complete'
                          : 'Sponsorship Memo Document · Needs Review'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMemoOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:brightness-110 transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Memo</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Interactive Memo Preview & Compliance Modal */}
      <MemoPreviewModal
        isOpen={isMemoOpen}
        onClose={() => setIsMemoOpen(false)}
        title={`Memo Review — ${episode.episodeNo}`}
        subtitle={`${episode.clientName || 'Internal'} · ${episode.title}`}
        documentName={episode.memoTitle}
        documentUrl={episode.memoUrl}
        deliverablesNote={episode.deliverablesNote}
        memoComplete={episode.memoComplete}
        onToggleMemoComplete={() =>
          onToggleMemoComplete(episode.id, !episode.memoComplete)
        }
      />
    </div>
  );
};
