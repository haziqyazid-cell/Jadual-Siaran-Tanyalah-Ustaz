import React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
  X,
} from 'lucide-react';

interface MemoPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  documentName: string;
  documentUrl?: string;
  deliverablesNote?: string;
  memoComplete?: boolean;
  onToggleMemoComplete?: () => void;
}

export const MemoPreviewModal: React.FC<MemoPreviewModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  documentName,
  documentUrl,
  deliverablesNote,
  memoComplete,
  onToggleMemoComplete,
}) => {
  if (!isOpen) return null;

  const hasExternalUrl =
    documentUrl &&
    (documentUrl.startsWith('http://') || documentUrl.startsWith('https://'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="memo-modal-title"
    >
      <div className="bg-surface-container border border-outline-variant rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-error-container/30 border border-error/30 flex items-center justify-center text-error shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="memo-modal-title"
                className="font-display text-lg font-semibold text-on-surface truncate"
              >
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs text-on-surface-variant truncate mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratonton memo"
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-2">
            <p className="text-xs font-semibold text-on-surface-variant">
              Fail Dokumen & Memo Penajaan
            </p>
            <p className="text-sm font-medium text-on-surface break-all">
              {documentName || 'Tiada nama fail direkodkan'}
            </p>
            {documentUrl && (
              <p className="text-xs font-mono text-primary break-all">
                {documentUrl}
              </p>
            )}
          </div>

          {deliverablesNote && (
            <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-1.5">
              <p className="text-xs font-semibold text-on-surface-variant">
                Deliverables & Arahan CTA
              </p>
              <p className="text-sm text-on-surface leading-relaxed">
                {deliverablesNote}
              </p>
            </div>
          )}

          {typeof memoComplete === 'boolean' && onToggleMemoComplete && (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className={`w-5 h-5 ${
                    memoComplete ? 'text-secondary' : 'text-error'
                  }`}
                />
                <div>
                  <p className="text-sm font-medium text-on-surface">
                    Status Semakan Pematuhan
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {memoComplete
                      ? 'Memo & skrip telah disahkan lengkap'
                      : 'Memo & skrip memerlukan semakan lanjut'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleMemoComplete}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  memoComplete
                    ? 'bg-secondary-container/20 text-secondary border border-secondary/30 hover:bg-secondary-container/30'
                    : 'bg-primary-container text-on-primary-container hover:bg-primary'
                }`}
              >
                {memoComplete ? 'Disahkan Lengkap' : 'Tandakan Lengkap'}
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container-high border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-bright transition-colors"
          >
            Tutup
          </button>
          {hasExternalUrl ? (
            <a
              href={documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:bg-primary transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka Pautan Dokumen</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:bg-primary transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Selesai Semakan</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
