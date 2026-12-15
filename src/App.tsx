import React, { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CheckCircle2, Cloud, Database, LogIn } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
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
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userSeeded, setUserSeeded] = useState(false);

  const [episodes, setEpisodes] = useState<Episode[]>(loadLocalEpisodes);
  const [clients, setClients] = useState<Client[]>(loadLocalClients);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const [view, setView] = useState<AppView>({ name: 'schedule' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setEpisodes(loadLocalEpisodes());
        setClients(loadLocalClients());
        setUserSeeded(false);
      }
    });
    return unsubscribe;
  }, []);

  // Persist local preview state when signed out
  useEffect(() => {
    if (authReady && !user) {
      try {
        localStorage.setItem(LOCAL_EPISODES_KEY, JSON.stringify(episodes));
        localStorage.setItem(LOCAL_CLIENTS_KEY, JSON.stringify(clients));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [authReady, user, episodes, clients]);

  // Ensure user profile & attach authenticated Firestore listeners
  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    setLoadingCloud(true);

    const ensureProfile = async () => {
      const userPath = `users/${user.uid}`;
      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            displayName: (user.displayName || 'Penerbit Studio').slice(0, 120),
            email: (user.email || 'studio@tv3.com.my').slice(0, 200),
            seededDemo: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) setUserSeeded(false);
        } else {
          const data = snap.data();
          if (!cancelled) setUserSeeded(Boolean(data?.seededDemo));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, userPath);
      }
    };

    ensureProfile();

    const episodesQuery = query(
      collection(db, 'episodes'),
      where('ownerId', '==', user.uid),
      limit(100)
    );

    const clientsQuery = query(
      collection(db, 'clients'),
      where('ownerId', '==', user.uid),
      limit(50)
    );

    const unsubEpisodes = onSnapshot(
      episodesQuery,
      (snapshot) => {
        const list: Episode[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Episode, 'id'>),
          id: d.id,
        }));
        setEpisodes(list);
        setLoadingCloud(false);
      },
      (error) => {
        setLoadingCloud(false);
        handleFirestoreError(error, OperationType.LIST, 'episodes');
      }
    );

    const unsubClients = onSnapshot(
      clientsQuery,
      (snapshot) => {
        const list: Client[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Client, 'id'>),
          id: d.id,
        }));
        setClients(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'clients');
      }
    );

    return () => {
      cancelled = true;
      unsubEpisodes();
      unsubClients();
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berjaya log masuk ke Studio Awan.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Log masuk Google dibatalkan atau gagal.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Log keluar berjaya.');
  };

  const handleSeedCloudDemo = async () => {
    if (!user || userSeeded) return;
    try {
      const batch = writeBatch(db);
      SEED_EPISODES.forEach((ep) => {
        const ref = doc(db, 'episodes', `${ep.id}-${user.uid.slice(0, 6)}`);
        const clean = sanitizeEpisodePayload({ ...ep, ownerId: user.uid });
        batch.set(ref, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      SEED_CLIENTS.forEach((c) => {
        const ref = doc(db, 'clients', `${c.id}-${user.uid.slice(0, 6)}`);
        const clean = sanitizeClientPayload({ ...c, ownerId: user.uid });
        batch.set(ref, {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      const userRef = doc(db, 'users', user.uid);
      batch.update(userRef, {
        seededDemo: true,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setUserSeeded(true);
      showToast('10 rekod contoh TV3 & TV9 berjaya dimuatkan!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'episodes');
    }
  };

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
      ownerId: user?.uid || 'local',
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

    if (user) {
      const path = `episodes/${newId}`;
      try {
        await setDoc(doc(db, 'episodes', newId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      setEpisodes((prev) => [{ ...payload, id: newId }, ...prev]);
    }
    showToast('Episod baharu berjaya disimpan ke jadual.');
  };

  const handleSaveEpisode = async (
    data: Omit<Episode, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const targetId = existingId || `ep-${Date.now()}`;
    const payload = sanitizeEpisodePayload({
      ...data,
      ownerId: user?.uid || 'local',
    });

    if (user) {
      const path = `episodes/${targetId}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, 'episodes', targetId), {
            episodeNo: payload.episodeNo,
            title: payload.title,
            dateMasihi: payload.dateMasihi,
            dateHijrah: payload.dateHijrah,
            broadcastType: payload.broadcastType,
            recordedDate: payload.recordedDate,
            status: payload.status,
            synopsis: payload.synopsis,
            dalilReferences: payload.dalilReferences,
            panelName: payload.panelName,
            tauliahStatus: payload.tauliahStatus,
            daiName: payload.daiName,
            producerName: payload.producerName,
            clientName: payload.clientName,
            materialId: payload.materialId,
            deliverablesNote: payload.deliverablesNote,
            memoTitle: payload.memoTitle,
            memoUrl: payload.memoUrl,
            memoComplete: payload.memoComplete,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'episodes', targetId), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    } else {
      setEpisodes((prev) => {
        if (existingId) {
          return prev.map((ep) =>
            ep.id === existingId ? { ...payload, id: existingId } : ep
          );
        }
        return [{ ...payload, id: targetId }, ...prev];
      });
    }

    showToast('Rekod episod berjaya disimpan ke Arkib Siaran.');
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
    if (user) {
      const path = `episodes/${episodeId}`;
      try {
        await updateDoc(doc(db, 'episodes', episodeId), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    } else {
      setEpisodes((prev) =>
        prev.map((ep) => (ep.id === episodeId ? { ...ep, status } : ep))
      );
    }
    showToast(`Status dikemas kini kepada "${status}".`);
  };

  const handleToggleMemoComplete = async (
    episodeId: string,
    memoComplete: boolean
  ) => {
    const target = episodes.find((e) => e.id === episodeId);
    if (!target) return;

    if (user) {
      const path = `episodes/${episodeId}`;
      try {
        await updateDoc(doc(db, 'episodes', episodeId), {
          memoComplete,
          memoTitle: target.memoTitle,
          memoUrl: target.memoUrl,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    } else {
      setEpisodes((prev) =>
        prev.map((ep) => (ep.id === episodeId ? { ...ep, memoComplete } : ep))
      );
    }
    showToast(
      memoComplete
        ? 'Memo disahkan lengkap.'
        : 'Memo ditandakan perlu semakan.'
    );
  };

  const handleDeleteEpisode = async (episodeId: string) => {
    if (user) {
      const path = `episodes/${episodeId}`;
      try {
        await deleteDoc(doc(db, 'episodes', episodeId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    } else {
      setEpisodes((prev) => prev.filter((ep) => ep.id !== episodeId));
    }
    showToast('Rekod episod dipadamkan.');
    setView({ name: 'schedule' });
  };

  const handleSaveClient = async (
    data: Omit<Client, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const targetId = existingId || `client-${Date.now()}`;
    const payload = sanitizeClientPayload({
      ...data,
      ownerId: user?.uid || 'local',
    });

    if (user) {
      const path = `clients/${targetId}`;
      try {
        if (existingId) {
          await updateDoc(doc(db, 'clients', targetId), {
            name: payload.name,
            broadcastDays: payload.broadcastDays,
            totalSlots: payload.totalSlots,
            usedSlots: payload.usedSlots,
            status: payload.status,
            deliverables: payload.deliverables,
            notes: payload.notes,
            documents: payload.documents,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'clients', targetId), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    } else {
      setClients((prev) => {
        if (existingId) {
          return prev.map((c) =>
            c.id === existingId ? { ...payload, id: existingId } : c
          );
        }
        return [{ ...payload, id: targetId }, ...prev];
      });
    }
    showToast('Maklumat client & baki slot berjaya disimpan.');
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
    view.name === 'episode-detail' || (view.name === 'episode-form' && view.episodeId)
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
          setView({ name: 'episode-form', returnTo: activeSection === 'clients' ? 'schedule' : activeSection })
        }
        user={user}
        authReady={authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="lg:pl-64 min-h-screen px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-12">
        {/* Cloud Sync Status Strip (subtle, actionable) */}
        {authReady && !user && (
          <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant">
            <div className="flex items-center gap-2.5 text-xs text-on-surface-variant">
              <Cloud className="w-4 h-4 text-primary shrink-0" />
              <span>
                Mod pratonton tempatan aktif. Log masuk Google untuk menyegerakkan jadual dan slot ke pangkalan data awan.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold hover:bg-primary transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log Masuk Google</span>
            </button>
          </div>
        )}

        {authReady &&
          user &&
          !loadingCloud &&
          !userSeeded &&
          episodes.length === 0 &&
          clients.length === 0 && (
            <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface-container border border-primary/40">
              <div className="flex items-center gap-2.5 text-sm text-on-surface">
                <Database className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Ruang kerja awan anda masih kosong. Muatkan set data contoh Tanyalah Ustaz (7 episod & 3 client) untuk bermula.
                </span>
              </div>
              <button
                type="button"
                onClick={handleSeedCloudDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-semibold hover:bg-primary transition-colors whitespace-nowrap"
              >
                <span>Muat Data Contoh</span>
              </button>
            </div>
          )}

        {loadingCloud && episodes.length === 0 ? (
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="h-10 w-72 bg-surface-container rounded-lg animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-32 bg-surface-container border border-outline-variant rounded-xl animate-pulse" />
              <div className="h-32 bg-surface-container border border-outline-variant rounded-xl animate-pulse" />
              <div className="h-32 bg-surface-container border border-outline-variant rounded-xl animate-pulse" />
            </div>
            <div className="h-40 bg-surface-container border border-outline-variant rounded-xl animate-pulse" />
          </div>
        ) : (
          <>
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
                  Episod tidak ditemui
                </p>
                <button
                  type="button"
                  onClick={() => setView({ name: 'schedule' })}
                  className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold"
                >
                  Kembali ke Jadual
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
          </>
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
