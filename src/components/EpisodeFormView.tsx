import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Save,
  Settings,
  Upload,
  Users,
} from 'lucide-react';
import type {
  BroadcastType,
  Client,
  Episode,
  EpisodeStatus,
  TauliahStatus,
} from '../types';
import { BLUEPRINT_LIMITS } from '../types';
import { STATUS_DISPLAY_LABELS } from '../data/seedData';

interface EpisodeFormViewProps {
  existingEpisode?: Episode;
  clients: Client[];
  onCancel: () => void;
  onSave: (
    data: Omit<Episode, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
}

export const EpisodeFormView: React.FC<EpisodeFormViewProps> = ({
  existingEpisode,
  clients,
  onCancel,
  onSave,
}) => {
  const [dateMasihi, setDateMasihi] = useState(
    existingEpisode?.dateMasihi || '2026-12-20'
  );
  const [dateHijrah, setDateHijrah] = useState(
    existingEpisode?.dateHijrah || '10 Rejab 1448H'
  );
  const [episodeNo, setEpisodeNo] = useState(
    existingEpisode?.episodeNo || 'Ep 129'
  );
  const [broadcastType, setBroadcastType] = useState<BroadcastType>(
    existingEpisode?.broadcastType || 'LIVE'
  );
  const [recordedDate, setRecordedDate] = useState(
    existingEpisode?.recordedDate || ''
  );
  const [status, setStatus] = useState<EpisodeStatus>(
    existingEpisode?.status || 'Belum Bersiaran'
  );

  const [title, setTitle] = useState(existingEpisode?.title || '');
  const [synopsis, setSynopsis] = useState(existingEpisode?.synopsis || '');
  const [dalilText, setDalilText] = useState(
    existingEpisode?.dalilReferences.join('\n') || ''
  );

  const [panelName, setPanelName] = useState(existingEpisode?.panelName || '');
  const [tauliahStatus, setTauliahStatus] = useState<TauliahStatus>(
    existingEpisode?.tauliahStatus || 'Tauliah Sah'
  );
  const [daiName, setDaiName] = useState(existingEpisode?.daiName || '');
  const [producerName, setProducerName] = useState(
    existingEpisode?.producerName || ''
  );

  const [clientName, setClientName] = useState(
    existingEpisode?.clientName || clients[0]?.name || ''
  );
  const [materialId, setMaterialId] = useState(
    existingEpisode?.materialId || ''
  );
  const [deliverablesNote, setDeliverablesNote] = useState(
    existingEpisode?.deliverablesNote || ''
  );
  const [memoUrl, setMemoUrl] = useState(existingEpisode?.memoUrl || '');
  const [memoTitle, setMemoTitle] = useState(existingEpisode?.memoTitle || '');
  const [memoComplete, setMemoComplete] = useState(
    existingEpisode ? existingEpisode.memoComplete : true
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMemoTitle(file.name);
      if (!memoUrl) {
        setMemoUrl(`#file-${file.name}`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !panelName.trim() || !episodeNo.trim()) return;
    setIsSaving(true);
    try {
      const dalilReferences = dalilText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, BLUEPRINT_LIMITS.DALIL_MAX_ITEMS);

      await onSave(
        {
          episodeNo: episodeNo.trim(),
          title: title.trim(),
          dateMasihi,
          dateHijrah: dateHijrah.trim(),
          broadcastType,
          recordedDate: broadcastType === 'RECORDED' ? recordedDate.trim() : '',
          status,
          synopsis: synopsis.trim(),
          dalilReferences,
          panelName: panelName.trim(),
          tauliahStatus,
          daiName: daiName.trim(),
          producerName: producerName.trim(),
          clientName: clientName.trim(),
          materialId: materialId.trim(),
          deliverablesNote: deliverablesNote.trim(),
          memoTitle: memoTitle.trim(),
          memoUrl: memoUrl.trim(),
          memoComplete,
        },
        existingEpisode?.id
      );
    } finally {
      setIsSaving(false);
    }
  };

  const clientChoices = Array.from(
    new Set([
      ...clients.map((c) => c.name),
      'MUSIL',
      'Mardhah',
      'TV3',
      'TV9',
      ...(existingEpisode?.clientName ? [existingEpisode.clientName] : []),
    ])
  ).filter(Boolean);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Breadcrumb & Page Header */}
      <header className="mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant mb-2">
          <button
            type="button"
            onClick={onCancel}
            className="hover:text-on-surface transition-colors"
          >
            Broadcast Schedule
          </button>
          <ChevronRight className="w-4 h-4" />
          <span className="text-primary">Episode Record</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-bold text-on-surface">
              {existingEpisode
                ? `Edit Episode: ${existingEpisode.episodeNo}`
                : 'Add / Edit Episode'}
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Manage broadcast records, dalil content, panelist credentials, and TV3 & TV9 technical deliverables.
            </p>
          </div>
        </div>
      </header>

      {/* Episode Form */}
      <form id="episodeForm" onSubmit={handleSubmit} className="space-y-6 pb-24">
        {/* Section 1: Broadcast Information */}
        <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-outline-variant pb-4">
            <div className="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-on-surface">
                1. Broadcast Information
              </h3>
              <p className="text-xs text-on-surface-variant">
                Official air date, episode number, recording type, and current status.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label
                htmlFor="tarikhMasihi"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Gregorian Date <span className="text-error">*</span>
              </label>
              <input
                id="tarikhMasihi"
                type="date"
                required
                value={dateMasihi}
                onChange={(e) => setDateMasihi(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="tarikhHijrah"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Hijri Date
              </label>
              <input
                id="tarikhHijrah"
                type="text"
                maxLength={BLUEPRINT_LIMITS.DATE_HIJRAH_MAX}
                value={dateHijrah}
                onChange={(e) => setDateHijrah(e.target.value)}
                placeholder="e.g., 14 Ramadan 1448H"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="noEpisod"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Episode No. <span className="text-error">*</span>
              </label>
              <input
                id="noEpisod"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.EPISODE_NO_MAX}
                value={episodeNo}
                onChange={(e) => setEpisodeNo(e.target.value)}
                placeholder="e.g., Ep 129"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Broadcast Type */}
            <div>
              <span className="block text-xs font-semibold text-on-surface-variant mb-2.5">
                Broadcast Type
              </span>
              <div
                role="radiogroup"
                aria-label="Broadcast Type"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
              >
                {(['LIVE', 'RECORDED', 'REPEAT', 'STANDBY'] as BroadcastType[]).map(
                  (type) => (
                    <label key={type} className="cursor-pointer">
                      <input
                        type="radio"
                        name="jenisSiaran"
                        value={type}
                        checked={broadcastType === type}
                        onChange={() => setBroadcastType(type)}
                        className="sr-only"
                      />
                      <div
                        className={`flex items-center justify-center px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all ${
                          broadcastType === type
                            ? 'bg-primary-container/20 border-primary text-primary'
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span>{type}</span>
                      </div>
                    </label>
                  )
                )}
              </div>
              {broadcastType === 'RECORDED' && (
                <div className="mt-3">
                  <label
                    htmlFor="tarikhRakam"
                    className="block text-xs font-semibold text-on-surface-variant mb-1.5"
                  >
                    Studio Recording Date (e.g., 16/11)
                  </label>
                  <input
                    id="tarikhRakam"
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.RECORDED_DATE_MAX}
                    value={recordedDate}
                    onChange={(e) => setRecordedDate(e.target.value)}
                    placeholder="e.g., 16/11"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              )}
            </div>

            {/* Episode Status */}
            <div>
              <span className="block text-xs font-semibold text-on-surface-variant mb-2.5">
                Episode Status
              </span>
              <div
                role="radiogroup"
                aria-label="Episode Status"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                {(
                  [
                    'Belum Bersiaran',
                    'Telah Rakam',
                    'Telah Bersiaran',
                  ] as EpisodeStatus[]
                ).map((st) => {
                  const isActive = status === st;
                  const activeStyle =
                    st === 'Telah Rakam'
                      ? 'bg-tertiary/15 border-tertiary text-tertiary'
                      : st === 'Telah Bersiaran'
                      ? 'bg-secondary/15 border-secondary text-secondary'
                      : 'bg-primary-container/20 border-primary text-primary';

                  return (
                    <label key={st} className="cursor-pointer">
                      <input
                        type="radio"
                        name="statusEpisod"
                        value={st}
                        checked={isActive}
                        onChange={() => setStatus(st)}
                        className="sr-only"
                      />
                      <div
                        className={`flex items-center justify-center px-3 py-2.5 rounded-lg border text-xs font-semibold transition-all text-center whitespace-nowrap ${
                          isActive
                            ? activeStyle
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        {STATUS_DISPLAY_LABELS[st]}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Content */}
        <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-outline-variant pb-4">
            <div className="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-on-surface">
                2. Content
              </h3>
              <p className="text-xs text-on-surface-variant">
                Discussion topic, brief synopsis, and Quran / Hadith scriptural references.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="tajukEpisod"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Episode Topic <span className="text-error">*</span>
              </label>
              <input
                id="tajukEpisod"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter full episode topic..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="sinopsis"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Discussion Synopsis
              </label>
              <textarea
                id="sinopsis"
                rows={4}
                maxLength={BLUEPRINT_LIMITS.SYNOPSIS_MAX}
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                placeholder="Provide topic synopsis and key talking points..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="dalilRefs"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Quran & Hadith Dalil References (one reference per line)
              </label>
              <textarea
                id="dalilRefs"
                rows={3}
                value={dalilText}
                onChange={(e) => setDalilText(e.target.value)}
                placeholder="Surah Al-Baqarah, Ayat 183: ..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all resize-y"
              />
            </div>
          </div>
        </section>

        {/* Section 3: Panelists & Crew */}
        <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-outline-variant pb-4">
            <div className="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-on-surface">
                3. Panelists & Crew
              </h3>
              <p className="text-xs text-on-surface-variant">
                Guest speaker details, state tauliah verification, and production crew.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="namaPanelis"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Panelist Name <span className="text-error">*</span>
              </label>
              <input
                id="namaPanelis"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.PANEL_NAME_MAX}
                value={panelName}
                onChange={(e) => setPanelName(e.target.value)}
                placeholder="e.g., Ustaz Dato' Dr. Ahmad..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="statusTauliah"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Tauliah Status
              </label>
              <select
                id="statusTauliah"
                value={tauliahStatus}
                onChange={(e) =>
                  setTauliahStatus(e.target.value as TauliahStatus)
                }
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              >
                <option value="Tauliah Sah">Valid Tauliah (Verified)</option>
                <option value="Belum Lengkap">Incomplete (Needs Verification)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="namaDai"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Da'i / Host
              </label>
              <input
                id="namaDai"
                type="text"
                maxLength={BLUEPRINT_LIMITS.DAI_NAME_MAX}
                value={daiName}
                onChange={(e) => setDaiName(e.target.value)}
                placeholder="e.g., Da'i Izzhar"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="namaProducer"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Producer
              </label>
              <input
                id="namaProducer"
                type="text"
                maxLength={BLUEPRINT_LIMITS.PRODUCER_NAME_MAX}
                value={producerName}
                onChange={(e) => setProducerName(e.target.value)}
                placeholder="Assigned producer name"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Client & Technical */}
        <section className="bg-surface-container border border-outline-variant rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-outline-variant pb-4">
            <div className="w-9 h-9 rounded-lg bg-primary-container/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-on-surface">
                4. Client & Technical
              </h3>
              <p className="text-xs text-on-surface-variant">
                Slot sponsorship, TV3/TV9 broadcast Material IDs, CTA instructions, and compliance documents.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="pilihClient"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                Select Client
              </label>
              <select
                id="pilihClient"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              >
                <option value="">-- No Sponsor (Internal Slot) --</option>
                {clientChoices.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="materialId"
                className="block text-xs font-semibold text-on-surface-variant mb-2"
              >
                TV3 & TV9 Material ID
              </label>
              <input
                id="materialId"
                type="text"
                maxLength={BLUEPRINT_LIMITS.MATERIAL_ID_MAX}
                value={materialId}
                onChange={(e) => setMaterialId(e.target.value)}
                placeholder="e.g., HD3L26000812 / HD6326001640"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="catatanCta"
              className="block text-xs font-semibold text-on-surface-variant mb-2"
            >
              CTA / Deliverables Notes
            </label>
            <textarea
              id="catatanCta"
              rows={3}
              maxLength={BLUEPRINT_LIMITS.DELIVERABLES_NOTE_MAX}
              value={deliverablesNote}
              onChange={(e) => setDeliverablesNote(e.target.value)}
              placeholder="Include lower-third instructions, donation QR code details, or sponsor requirements..."
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-2">
              Memo / Document Link (PDF)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                id="pautanDokumen"
                type="text"
                maxLength={BLUEPRINT_LIMITS.MEMO_URL_MAX}
                value={memoUrl}
                onChange={(e) => setMemoUrl(e.target.value)}
                placeholder="https://drive.arkib.my/memo-tu-129.pdf"
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
              />
              <label
                htmlFor="muatNaikPdf"
                className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-surface-container-lowest border border-dashed border-outline-variant hover:border-primary cursor-pointer transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Upload className="w-4 h-4 text-primary shrink-0" />
                  <span
                    className={`text-sm truncate ${
                      memoTitle ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {memoTitle || 'Upload PDF file...'}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-primary bg-primary-container/15 px-2.5 py-1 rounded shrink-0">
                  Choose File
                </span>
                <input
                  id="muatNaikPdf"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            <label className="mt-3 inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={memoComplete}
                onChange={(e) => setMemoComplete(e.target.checked)}
                className="w-4 h-4 rounded border-outline-variant bg-surface-container-lowest text-primary-container focus:ring-primary-container"
              />
              <span className="text-sm text-on-surface">
                Memo & script documents verified complete
              </span>
            </label>
          </div>
        </section>
      </form>

      {/* Sticky Footer */}
      <footer className="sticky bottom-16 lg:bottom-0 z-30 bg-surface-container-low/95 backdrop-blur border-t border-outline-variant -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <span className="hidden sm:inline-block text-xs text-on-surface-variant">
            All changes will sync with the TV3 & TV9 scheduling system.
          </span>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-lg bg-surface-container border border-outline-variant text-on-surface text-sm font-medium hover:bg-surface-container-high transition-all duration-150 active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="episodeForm"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:bg-primary disabled:opacity-60 transition-all duration-150 active:scale-[0.98] inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Episode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
