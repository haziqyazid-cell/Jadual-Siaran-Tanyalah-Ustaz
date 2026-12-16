import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { STATUS_DISPLAY_LABELS } from './data/seedData';
import type {
  AppView,
  BroadcastType,
  Client,
  Episode,
  EpisodeStatus,
} from './types';
import { sanitizeClientPayload, sanitizeEpisodePayload } from './types';
import { SEED_CLIENTS, SEED_EPISODES } from './data/seedData';
import { SidebarNav } from './components/SidebarNav';
import { ScheduleView } from './components/ScheduleView';
import { ArchiveView } from './components/ArchiveView';
import { ClientsView } from './components/ClientsView';
import { EpisodeDetailView } from './components/EpisodeDetailView';
import { EpisodeFormView } from './components/EpisodeFormView';

const LOCAL_EPISODES_KEY = 'arkib_siaran_episodes_v1';
const LOCAL_CLIENTS_KEY = 'arkib_siaran_clients_v1';

function loadLocalEpisodes(): Episode[] {
  try {
    const raw = localStorage.getItem(LOCAL_EPISODES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupted local storage
  }
  return SEED_EPISODES.map((ep) => ({ ...ep, ownerId: 'local' }));
}

function loadLocalClients(): Client[] {
  try {
    const raw = localStorage.getItem(LOCAL_CLIENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore corrupted local storage
  }
  return SEED_CLIENTS.map((c) => ({ ...c, ownerId: 'local' }));
}

export default function App() {
  const [episodes, setEpisodes] = useState<Episode[]>(loadLocalEpisodes);
  const [clients, setClients] = useState<Client[]>(loadLocalClients);

  const [view, setView] = useState<AppView>({ name: 'schedule' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_EPISODES_KEY, JSON.stringify(episodes));
      localStorage.setItem(LOCAL_CLIENTS_KEY, JSON.stringify(clients));
    } catch {
      // ignore storage quota errors
    }
  }, [episodes, clients]);

  const handleQuickCreateEpisode = async (data: {
    episodeNo: string;
    broadcastType: BroadcastType;
    title: string;
    dateMasihi: string;
    panelName: string;
    clientName: string;
  }) => {
    const newId = `ep-${Date.now()}`;
    const payload = sanitizeEpisodePayload({
      ownerId: 'local',
      episodeNo: data.episodeNo,
      title: data.title,
      dateMasihi: data.dateMasihi,
      dateHijrah: '',
      broadcastType: data.broadcastType,
      recordedDate: '',
      status: 'Belum Bersiaran',
      synopsis: '',
      dalilReferences: [],
      panelName: data.panelName,
      tauliahStatus: 'Tauliah Sah',
      daiName: '',
      producerName: 'Shamsimar',
      clientName: data.clientName,
      materialId: '',
      deliverablesNote: '',
      memoTitle: '',
      memoUrl: '',
      memoComplete: false,
    });

    setEpisodes((prev) => [{ ...payload, id: newId }, ...prev]);
    showToast('New episode saved to schedule.');
  };

  const handleSaveEpisode = async (
    data: Omit<Episode, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const targetId = existingId || `ep-${Date.now()}`;
    const payload = sanitizeEpisodePayload({
      ...data,
      ownerId: 'local',
    });

    setEpisodes((prev) => {
      if (existingId) {
        return prev.map((ep) =>
          ep.id === existingId ? { ...payload, id: existingId } : ep
        );
      }
      return [{ ...payload, id: targetId }, ...prev];
    });

    showToast('Episode record saved to Archive.');
    setView({
      name: 'episode-detail',
      episodeId: targetId,
      returnTo: 'schedule',
    });
  };

  const handleUpdateEpisodeStatus = async (
    episodeId: string,
    status: EpisodeStatus
  ) => {
    setEpisodes((prev) =>
      prev.map((ep) => (ep.id === episodeId ? { ...ep, status } : ep))
    );
    showToast(`Status updated to "${STATUS_DISPLAY_LABELS[status]}".`);
  };

  const handleToggleMemoComplete = async (
    episodeId: string,
    memoComplete: boolean
  ) => {
    setEpisodes((prev) =>
      prev.map((ep) => (ep.id === episodeId ? { ...ep, memoComplete } : ep))
    );
    showToast(
      memoComplete
        ? 'Memo verified complete.'
        : 'Memo marked as needing review.'
    );
  };

  const handleDeleteEpisode = async (episodeId: string) => {
    setEpisodes((prev) => prev.filter((ep) => ep.id !== episodeId));
    showToast('Episode record deleted.');
    setView({ name: 'schedule' });
  };

  const handleSaveClient = async (
    data: Omit<Client, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const targetId = existingId || `client-${Date.now()}`;
    const payload = sanitizeClientPayload({
      ...data,
      ownerId: 'local',
    });

    setClients((prev) => {
      if (existingId) {
        return prev.map((c) =>
          c.id === existingId ? { ...payload, id: existingId } : c
        );
      }
      return [{ ...payload, id: targetId }, ...prev];
    });
    showToast('Client & slot balance saved.');
  };

  const activeSection: 'schedule' | 'archive' | 'clients' =
    view.name === 'archive'
      ? 'archive'
      : view.name === 'clients'
      ? 'clients'
      : view.name === 'episode-detail'
      ? view.returnTo
      : 'schedule';

  const activeEpisode =
    view.name === 'episode-detail' ||
    (view.name === 'episode-form' && view.episodeId)
      ? episodes.find((e) => e.id === view.episodeId)
      : undefined;

  const navigateToSection = (section: 'schedule' | 'archive' | 'clients') => {
    if (section === 'archive') setView({ name: 'archive' });
    else if (section === 'clients') setView({ name: 'clients' });
    else setView({ name: 'schedule' });
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SidebarNav
        activeSection={activeSection}
        onNavigate={navigateToSection}
        onAddEpisode={() =>
          setView({
            name: 'episode-form',
            returnTo: activeSection === 'clients' ? 'schedule' : activeSection,
          })
        }
      />

      <main className="lg:pl-64 min-h-screen px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-12">
        {view.name === 'schedule' && (
          <ScheduleView
            episodes={episodes}
            clients={clients}
            onOpenEpisode={(episodeId) =>
              setView({
                name: 'episode-detail',
                episodeId,
                returnTo: 'schedule',
              })
            }
            onOpenFullForm={() =>
              setView({ name: 'episode-form', returnTo: 'schedule' })
            }
            onQuickCreateEpisode={handleQuickCreateEpisode}
          />
        )}

        {view.name === 'archive' && (
          <ArchiveView
            episodes={episodes}
            clients={clients}
            initialClientFilter={view.initialClientFilter}
            onOpenEpisode={(episodeId) =>
              setView({
                name: 'episode-detail',
                episodeId,
                returnTo: 'archive',
              })
            }
            onShowToast={showToast}
          />
        )}

        {view.name === 'clients' && (
          <ClientsView
            clients={clients}
            onViewClientEpisodes={(clientName) =>
              setView({ name: 'archive', initialClientFilter: clientName })
            }
            onSaveClient={handleSaveClient}
          />
        )}

        {view.name === 'episode-detail' && activeEpisode && (
          <EpisodeDetailView
            episode={activeEpisode}
            onBack={() => navigateToSection(view.returnTo)}
            onEdit={() =>
              setView({
                name: 'episode-form',
                episodeId: activeEpisode.id,
                returnTo: 'episode-detail',
              })
            }
            onDelete={handleDeleteEpisode}
            onUpdateStatus={handleUpdateEpisodeStatus}
            onToggleMemoComplete={handleToggleMemoComplete}
          />
        )}

        {view.name === 'episode-detail' && !activeEpisode && (
          <div className="max-w-xl mx-auto bg-surface-container border border-outline-variant rounded-xl p-8 text-center space-y-4">
            <p className="text-base font-semibold text-on-surface">
              Episode not found
            </p>
            <button
              type="button"
              onClick={() => setView({ name: 'schedule' })}
              className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold"
            >
              Back to Schedule
            </button>
          </div>
        )}

        {view.name === 'episode-form' && (
          <EpisodeFormView
            existingEpisode={activeEpisode}
            clients={clients}
            onCancel={() => {
              if (view.returnTo === 'episode-detail' && view.episodeId) {
                setView({
                  name: 'episode-detail',
                  episodeId: view.episodeId,
                  returnTo: 'schedule',
                });
              } else {
                navigateToSection(
                  view.returnTo === 'archive' ? 'archive' : 'schedule'
                );
              }
            }}
            onSave={handleSaveEpisode}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-6 z-50 flex items-center gap-2.5 bg-surface-container-highest text-on-surface border border-secondary/40 px-4 py-3 rounded-xl shadow-xl"
        >
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
