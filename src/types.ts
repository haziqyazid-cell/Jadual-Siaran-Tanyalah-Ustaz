export type BroadcastType = 'LIVE' | 'RECORDED' | 'REPEAT' | 'STANDBY';
export type EpisodeStatus = 'Belum Bersiaran' | 'Telah Rakam' | 'Telah Bersiaran';
export type TauliahStatus = 'Tauliah Sah' | 'Belum Lengkap';
export type ClientStatus = 'active' | 'done';

export interface ClientDocument {
  title: string;
  type: 'pdf' | 'tauliah';
  url: string;
}

export interface Episode {
  id: string;
  ownerId: string;
  episodeNo: string;
  title: string;
  dateMasihi: string; // YYYY-MM-DD
  dateHijrah: string;
  broadcastType: BroadcastType;
  recordedDate: string;
  status: EpisodeStatus;
  synopsis: string;
  dalilReferences: string[];
  panelName: string;
  tauliahStatus: TauliahStatus;
  daiName: string;
  producerName: string;
  clientName: string;
  materialId: string;
  deliverablesNote: string;
  memoTitle: string;
  memoUrl: string;
  memoComplete: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Client {
  id: string;
  ownerId: string;
  name: string;
  broadcastDays: string;
  totalSlots: number;
  usedSlots: number;
  status: ClientStatus;
  deliverables: string[];
  notes: string;
  documents: ClientDocument[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppView =
  | { name: 'schedule' }
  | { name: 'archive'; initialClientFilter?: string }
  | { name: 'clients' }
  | { name: 'episode-detail'; episodeId: string; returnTo: 'schedule' | 'archive' | 'clients' }
  | { name: 'episode-form'; episodeId?: string; returnTo: 'schedule' | 'archive' | 'episode-detail' };

/**
 * Validation boundaries synchronized verbatim with firebase-blueprint.json and firestore.rules
 */
export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  EPISODE_NO_MAX: 40,
  TITLE_MAX: 220,
  DATE_MASIHI_MAX: 20,
  DATE_HIJRAH_MAX: 60,
  RECORDED_DATE_MAX: 30,
  SYNOPSIS_MAX: 4000,
  DALIL_MAX_ITEMS: 10,
  DALIL_ITEM_MAX: 300,
  PANEL_NAME_MAX: 160,
  DAI_NAME_MAX: 120,
  PRODUCER_NAME_MAX: 120,
  CLIENT_NAME_MAX: 120,
  MATERIAL_ID_MAX: 120,
  DELIVERABLES_NOTE_MAX: 1000,
  MEMO_TITLE_MAX: 200,
  MEMO_URL_MAX: 500,
  CLIENT_FULL_NAME_MAX: 140,
  BROADCAST_DAYS_MAX: 120,
  CLIENT_NOTES_MAX: 500,
  MAX_TOTAL_SLOTS: 10000,
  MAX_LIST_ITEMS: 10,
} as const;

export function sanitizeEpisodePayload(
  input: Omit<Episode, 'id' | 'createdAt' | 'updatedAt'>
): Omit<Episode, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    ownerId: input.ownerId.trim().slice(0, 128),
    episodeNo: input.episodeNo.trim().slice(0, BLUEPRINT_LIMITS.EPISODE_NO_MAX) || 'Ep Baru',
    title: input.title.trim().slice(0, BLUEPRINT_LIMITS.TITLE_MAX) || 'Episod Tanpa Tajuk',
    dateMasihi: BLUEPRINT_LIMITS.DATE_PATTERN.test(input.dateMasihi.trim())
      ? input.dateMasihi.trim()
      : '2026-12-15',
    dateHijrah: input.dateHijrah.trim().slice(0, BLUEPRINT_LIMITS.DATE_HIJRAH_MAX),
    broadcastType: input.broadcastType,
    recordedDate: input.recordedDate.trim().slice(0, BLUEPRINT_LIMITS.RECORDED_DATE_MAX),
    status: input.status,
    synopsis: input.synopsis.trim().slice(0, BLUEPRINT_LIMITS.SYNOPSIS_MAX),
    dalilReferences: input.dalilReferences
      .map((item) => item.trim().slice(0, BLUEPRINT_LIMITS.DALIL_ITEM_MAX))
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.DALIL_MAX_ITEMS),
    panelName: input.panelName.trim().slice(0, BLUEPRINT_LIMITS.PANEL_NAME_MAX) || 'Panel Jemputan',
    tauliahStatus: input.tauliahStatus,
    daiName: input.daiName.trim().slice(0, BLUEPRINT_LIMITS.DAI_NAME_MAX),
    producerName: input.producerName.trim().slice(0, BLUEPRINT_LIMITS.PRODUCER_NAME_MAX),
    clientName: input.clientName.trim().slice(0, BLUEPRINT_LIMITS.CLIENT_NAME_MAX),
    materialId: input.materialId.trim().slice(0, BLUEPRINT_LIMITS.MATERIAL_ID_MAX),
    deliverablesNote: input.deliverablesNote.trim().slice(0, BLUEPRINT_LIMITS.DELIVERABLES_NOTE_MAX),
    memoTitle: input.memoTitle.trim().slice(0, BLUEPRINT_LIMITS.MEMO_TITLE_MAX),
    memoUrl: input.memoUrl.trim().slice(0, BLUEPRINT_LIMITS.MEMO_URL_MAX),
    memoComplete: Boolean(input.memoComplete),
  };
}

export function sanitizeClientPayload(
  input: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>
): Omit<Client, 'id' | 'createdAt' | 'updatedAt'> {
  const totalSlots = Math.max(1, Math.min(BLUEPRINT_LIMITS.MAX_TOTAL_SLOTS, Math.floor(input.totalSlots || 1)));
  const usedSlots = Math.max(0, Math.min(totalSlots, Math.floor(input.usedSlots || 0)));
  const computedStatus: ClientStatus = usedSlots >= totalSlots ? 'done' : input.status;

  return {
    ownerId: input.ownerId.trim().slice(0, 128),
    name: input.name.trim().slice(0, BLUEPRINT_LIMITS.CLIENT_FULL_NAME_MAX) || 'Client Baharu',
    broadcastDays: input.broadcastDays.trim().slice(0, BLUEPRINT_LIMITS.BROADCAST_DAYS_MAX),
    totalSlots,
    usedSlots,
    status: computedStatus,
    deliverables: input.deliverables
      .map((d) => d.trim().slice(0, 300))
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.MAX_LIST_ITEMS),
    notes: input.notes.trim().slice(0, BLUEPRINT_LIMITS.CLIENT_NOTES_MAX),
    documents: input.documents
      .filter((doc) => doc.title.trim().length > 0)
      .slice(0, BLUEPRINT_LIMITS.MAX_LIST_ITEMS)
      .map((doc) => ({
        title: doc.title.trim().slice(0, BLUEPRINT_LIMITS.MEMO_TITLE_MAX),
        type: doc.type === 'tauliah' ? 'tauliah' : 'pdf',
        url: doc.url.trim().slice(0, BLUEPRINT_LIMITS.MEMO_URL_MAX),
      })),
  };
}
