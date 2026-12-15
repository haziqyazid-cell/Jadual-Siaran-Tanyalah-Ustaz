import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Film,
  Info,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Client, ClientDocument, ClientStatus } from '../types';
import { MemoPreviewModal } from './MemoPreviewModal';

interface ClientsViewProps {
  clients: Client[];
  onViewClientEpisodes: (clientName: string) => void;
  onSaveClient: (
    data: Omit<Client, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
}

export const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  onViewClientEpisodes,
  onSaveClient,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'done'>('all');

  // Add/Edit Client Modal
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formName, setFormName] = useState('');
  const [formDays, setFormDays] = useState('');
  const [formTotalSlots, setFormTotalSlots] = useState(10);
  const [formUsedSlots, setFormUsedSlots] = useState(0);
  const [formDeliverables, setFormDeliverables] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formDocTitle, setFormDocTitle] = useState('');
  const [formDocUrl, setFormDocUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Memo preview modal state
  const [memoTarget, setMemoTarget] = useState<{
    client: Client;
    doc?: ClientDocument;
  } | null>(null);

  const stats = useMemo(() => {
    const activeCount = clients.filter((c) => c.status === 'active').length;
    const doneCount = clients.filter((c) => c.status === 'done').length;
    const totalSlots = clients.reduce((sum, c) => sum + c.totalSlots, 0);
    const usedSlots = clients.reduce((sum, c) => sum + c.usedSlots, 0);
    const remainingSlots = Math.max(0, totalSlots - usedSlots);
    return {
      totalCount: clients.length,
      activeCount,
      doneCount,
      totalSlots,
      usedSlots,
      remainingSlots,
    };
  }, [clients]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((c) => {
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const docNames = c.documents.map((d) => d.title.toLowerCase()).join(' ');
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.broadcastDays.toLowerCase().includes(q) ||
        docNames.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [clients, searchQuery, statusFilter]);

  const openCreateModal = () => {
    setEditingClient(null);
    setFormName('');
    setFormDays('Tuesday & Thursday');
    setFormTotalSlots(20);
    setFormUsedSlots(0);
    setFormDeliverables('');
    setFormNotes('');
    setFormDocTitle('');
    setFormDocUrl('');
    setIsClientModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormName(client.name);
    setFormDays(client.broadcastDays);
    setFormTotalSlots(client.totalSlots);
    setFormUsedSlots(client.usedSlots);
    setFormDeliverables(client.deliverables.join(', '));
    setFormNotes(client.notes);
    setFormDocTitle(client.documents[0]?.title || '');
    setFormDocUrl(client.documents[0]?.url || '');
    setIsClientModalOpen(true);
  };

  const handleSaveClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    setIsSaving(true);
    try {
      const total = Math.max(1, Number(formTotalSlots) || 1);
      const used = Math.max(0, Math.min(total, Number(formUsedSlots) || 0));
      const status: ClientStatus = used >= total ? 'done' : 'active';
      const deliverables = formDeliverables
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const docs: ClientDocument[] = [...(editingClient?.documents || [])];
      if (formDocTitle.trim()) {
        if (docs.length > 0 && editingClient) {
          docs[0] = {
            title: formDocTitle.trim(),
            type: docs[0].type,
            url: formDocUrl.trim() || '#memo',
          };
        } else {
          docs.unshift({
            title: formDocTitle.trim(),
            type: 'pdf',
            url: formDocUrl.trim() || '#memo',
          });
        }
      }

      await onSaveClient(
        {
          name: formName.trim(),
          broadcastDays: formDays.trim(),
          totalSlots: total,
          usedSlots: used,
          status,
          deliverables,
          notes: formNotes.trim(),
          documents: docs,
        },
        editingClient?.id
      );
      setIsClientModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl lg:text-[32px] lg:leading-[40px] font-bold text-on-surface">
            Client & Slot Tracker
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Monitor broadcast quotas, deliverables, and sponsor memo documents for TV3 & TV9.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary-container text-sm font-semibold px-4 py-2.5 rounded-lg transition-all duration-150 active:scale-[0.98] shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        </div>
      </header>

      {/* Quick KPI Strip */}
      <section aria-label="Client Slot Summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4">
          <p className="text-xs font-semibold text-on-surface-variant">Total Clients</p>
          <p className="font-display text-2xl font-bold text-on-surface mt-1 tabular-nums">
            {stats.totalCount}
          </p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4">
          <p className="text-xs font-semibold text-on-surface-variant">Remaining Slots</p>
          <p className="font-display text-2xl font-bold text-tertiary mt-1 tabular-nums">
            {stats.remainingSlots} Slots
          </p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4">
          <p className="text-xs font-semibold text-on-surface-variant">Slots Used</p>
          <p className="font-display text-2xl font-bold text-primary mt-1 tabular-nums">
            {stats.usedSlots} / {stats.totalSlots}
          </p>
        </div>
        <div className="bg-surface-container border border-outline-variant rounded-xl p-4">
          <p className="text-xs font-semibold text-on-surface-variant">Completed Campaigns</p>
          <p className="font-display text-2xl font-bold text-secondary mt-1 tabular-nums">
            {stats.doneCount} {stats.doneCount === 1 ? 'Client' : 'Clients'}
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client name or document..."
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: `All (${stats.totalCount})` },
              { id: 'active', label: `Active (${stats.activeCount})` },
              { id: 'done', label: `Completed (${stats.doneCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-surface-container-high text-primary border-primary/40'
                  : 'bg-surface-container text-on-surface-variant border-outline-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Client Cards Grid */}
      {filteredClients.length === 0 ? (
        <div className="bg-surface-container border border-outline-variant rounded-xl p-10 text-center space-y-2">
          <p className="text-base font-semibold text-on-surface">
            No clients found
          </p>
          <p className="text-sm text-on-surface-variant">
            Try adjusting your search query or add a new sponsor client.
          </p>
        </div>
      ) : (
        <section aria-label="Client List" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredClients.map((client) => {
            const remaining = Math.max(0, client.totalSlots - client.usedSlots);
            const pct = Math.min(
              100,
              Math.round((client.usedSlots / Math.max(1, client.totalSlots)) * 100)
            );
            const isDone = client.status === 'done' || remaining === 0;

            return (
              <article
                key={client.id}
                className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-outline transition-colors"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => openEditModal(client)}
                        className="text-left font-display text-xl font-semibold text-on-surface hover:text-primary transition-colors"
                        title="Click to edit client quota"
                      >
                        {client.name}
                      </button>
                      <div className="flex items-center gap-1.5 mt-1 text-on-surface-variant">
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span className="text-xs">
                          Broadcast Days: {client.broadcastDays || 'Flexible'}
                        </span>
                      </div>
                    </div>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold bg-secondary/15 text-secondary border border-secondary/30 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Completed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-tertiary/15 text-tertiary border border-tertiary/30 shrink-0 tabular-nums">
                        {remaining} Slots Left
                      </span>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="bg-surface-container-low border border-outline-variant rounded-lg p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-on-surface-variant">
                        Slot Usage
                      </span>
                      <span className="text-sm font-semibold text-on-surface tabular-nums">
                        {client.usedSlots} / {client.totalSlots} Slots Used
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDone ? 'bg-secondary' : 'bg-primary-container'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-on-surface-variant tabular-nums">
                      <span>{pct}% completed</span>
                      <span
                        className={`font-medium ${
                          isDone ? 'text-secondary' : 'text-tertiary'
                        }`}
                      >
                        {remaining} slots remaining
                      </span>
                    </div>
                  </div>

                  {/* Deliverables */}
                  {client.deliverables.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-on-surface-variant mb-2">
                        Deliverables
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {client.deliverables.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-high border border-outline-variant text-xs text-on-surface"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span>{item}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {client.notes && (
                    <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg bg-primary/10 border border-primary/25">
                      <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-primary">Notes</p>
                        <p className="text-xs text-on-surface mt-0.5">{client.notes}</p>
                      </div>
                    </div>
                  )}

                  {/* Documents */}
                  <div>
                    <p className="text-xs font-semibold text-on-surface-variant mb-2">
                      Documents & Memos
                    </p>
                    {client.documents.length > 0 ? (
                      <ul className="space-y-1.5">
                        {client.documents.map((docItem, index) => (
                          <li key={`${docItem.title}-${index}`}>
                            <button
                              type="button"
                              onClick={() =>
                                setMemoTarget({ client, doc: docItem })
                              }
                              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant hover:bg-surface-container-high transition-colors group text-left"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {docItem.type === 'tauliah' ? (
                                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-error shrink-0" />
                                )}
                                <span className="text-xs text-on-surface truncate">
                                  {docItem.title}
                                </span>
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 text-on-surface-variant group-hover:text-primary shrink-0" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-on-surface-variant italic">
                        No PDF document uploaded.
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => onViewClientEpisodes(client.name)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright border border-outline-variant text-sm font-medium text-on-surface transition-colors whitespace-nowrap"
                  >
                    <Film className="w-4 h-4 shrink-0" />
                    <span>View Episodes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMemoTarget({
                        client,
                        doc: client.documents[0],
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary-container hover:bg-primary text-sm font-semibold text-on-primary-container transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>Open Memo</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Add / Edit Client Modal */}
      {isClientModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="client-modal-title"
        >
          <div className="bg-surface-container border border-outline-variant rounded-xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
              <h3
                id="client-modal-title"
                className="font-display text-xl font-semibold text-on-surface"
              >
                {editingClient ? `Edit Client: ${editingClient.name}` : 'Add New Client'}
              </h3>
              <button
                type="button"
                onClick={() => setIsClientModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form className="mt-4 space-y-4" onSubmit={handleSaveClientSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Client Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g., Al Bayan"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Broadcast Days
                  </label>
                  <input
                    type="text"
                    value={formDays}
                    onChange={(e) => setFormDays(e.target.value)}
                    placeholder="e.g., Tuesday & Weekend"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Total Slot Quota
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={formTotalSlots}
                    onChange={(e) => setFormTotalSlots(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Slots Used
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={formTotalSlots}
                    required
                    value={formUsedSlots}
                    onChange={(e) => setFormUsedSlots(Number(e.target.value))}
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Deliverables (comma-separated)
                </label>
                <input
                  type="text"
                  value={formDeliverables}
                  onChange={(e) => setFormDeliverables(e.target.value)}
                  placeholder="e.g., 6 Mins Integration, 10s Bottom Panel"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Document / Memo Title
                  </label>
                  <input
                    type="text"
                    value={formDocTitle}
                    onChange={(e) => setFormDocTitle(e.target.value)}
                    placeholder="e.g., SM - Client x TU 2026.pdf"
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Memo Link (URL)
                  </label>
                  <input
                    type="text"
                    value={formDocUrl}
                    onChange={(e) => setFormDocUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Additional Notes
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g., Balance valid until March 2027"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setIsClientModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-bright"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:bg-primary disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Memo Preview Modal */}
      <MemoPreviewModal
        isOpen={Boolean(memoTarget)}
        onClose={() => setMemoTarget(null)}
        title={memoTarget ? `Sponsorship Memo — ${memoTarget.client.name}` : ''}
        subtitle={
          memoTarget
            ? `Broadcast Days: ${memoTarget.client.broadcastDays} · ${Math.max(
                0,
                memoTarget.client.totalSlots - memoTarget.client.usedSlots
              )} Slots Left`
            : undefined
        }
        documentName={
          memoTarget?.doc?.title ||
          memoTarget?.client.documents[0]?.title ||
          'No PDF file uploaded for this client.'
        }
        documentUrl={
          memoTarget?.doc?.url || memoTarget?.client.documents[0]?.url
        }
        deliverablesNote={
          memoTarget?.client.deliverables.length
            ? memoTarget.client.deliverables.join(', ')
            : memoTarget?.client.notes || undefined
        }
      />
    </div>
  );
};
