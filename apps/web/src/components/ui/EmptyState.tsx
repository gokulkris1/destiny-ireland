import { type ReactNode } from 'react';

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center px-6">
      {icon && <div className="w-16 h-16 rounded-full bg-primary-light flex items-center justify-center text-primary mb-3">{icon}</div>}
      <h3 className="font-heading font-bold text-dark text-lg mb-1">{title}</h3>
      {description && <p className="text-sm text-text-secondary mb-4">{description}</p>}
      {action}
    </div>
  );
}

export function LoadingSpinner({ size = 24 }: { size?: number }) {
  return (
    <div className="flex justify-center py-6">
      <div style={{ width: size, height: size }} className="border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
