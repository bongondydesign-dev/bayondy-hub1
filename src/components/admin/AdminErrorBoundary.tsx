"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { parseFirestoreErrorInfo } from "@/lib/firebase/errors";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class AdminErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("AdminErrorBoundary:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    const fsInfo = parseFirestoreErrorInfo(this.state.error);
    const message = fsInfo
      ? `Opération Firestore refusée (${fsInfo.operationType}${fsInfo.path ? ` · ${fsInfo.path}` : ""}). Vérifiez vos droits administrateur.`
      : this.state.error.message || "Une erreur inattendue est survenue.";

    return (
      <div className="grid min-h-[70vh] place-items-center px-4">
        <div className="flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border border-brand/30 bg-brand/[0.05] p-7 text-center">
          <span className="grid size-12 place-items-center rounded-xl border border-brand/30 bg-brand/[0.1] text-brand">
            <AlertTriangle className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[1.125rem] font-semibold text-ice/90">
              Erreur d&apos;application
            </h1>
            <p className="text-[0.875rem] leading-relaxed text-ice/60">{message}</p>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-[0.8125rem] font-medium text-white transition-colors hover:bg-brand-dark"
          >
            <RefreshCw className="size-3.5" strokeWidth={2} aria-hidden="true" />
            Réessayer
          </button>
        </div>
      </div>
    );
  }
}
