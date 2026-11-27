import { Zap } from 'lucide-react';

export function LoaderSmall({ text = 'Chargement...' }) {
  return (
    <div className="flex items-center justify-center py-4">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-eim-border border-t-eim-primary" />
      <span className="ml-3 text-sm font-medium text-eim-muted">{text}</span>
    </div>
  );
}

export function LoaderFull() {
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="text-center">
        <div className="mb-4 inline-flex h-16 w-16 animate-spin items-center justify-center rounded-full bg-gradient-to-r from-eim-primary to-blue-600">
          <Zap className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-eim-text dark:text-white">Chargement...</h3>
        <p className="mt-1 text-sm text-eim-muted">Préparation de votre espace</p>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="space-y-3 animate-fadeIn">
      <div className="skeleton h-8 w-3/4 rounded-lg" />
      <div className="space-y-2">
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
      </div>
      <div className="skeleton h-24 w-full rounded-lg" />
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skeleton h-12 w-full rounded-lg animate-fadeIn" style={{ animationDelay: `${i * 100}ms` }} />
      ))}
    </div>
  );
}
