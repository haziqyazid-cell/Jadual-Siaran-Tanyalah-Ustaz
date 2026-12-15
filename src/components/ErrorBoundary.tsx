import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Berlaku ralat yang tidak dijangka.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Maaf, sambungan atau pemprosesan data menghadapi masalah sementara.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error?.includes('Missing or insufficient permissions')) {
          friendlyMessage =
            'Akses pangkalan data disekat oleh peraturan keselamatan. Sila pastikan anda telah log masuk dengan akaun Google yang sah.';
        } else if (parsed?.error) {
          friendlyMessage = parsed.error;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface-container border border-outline-variant rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-error">
              <div className="w-10 h-10 rounded-lg bg-error-container/30 border border-error/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-on-surface">
                  Ralat Aplikasi
                </h1>
                <p className="text-xs text-on-surface-variant">
                  Arkib Siaran — Tanyalah Ustaz Hub
                </p>
              </div>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-sm font-semibold hover:brightness-110 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Muat Semula Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
