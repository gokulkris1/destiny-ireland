import { Component, type ReactNode } from 'react';
import { Button } from './Button';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  handleReset = () => {
    this.setState({ error: null });
    window.history.back();
  };

  render() {
    if (this.state.error) {
      return this.props.fallback ?? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
          <span className="text-5xl mb-3">🍀</span>
          <h2 className="font-heading text-xl font-bold text-dark mb-2">Something went wrong</h2>
          <p className="text-sm text-text-secondary mb-4 max-w-xs">
            {this.state.error.message ?? 'An unexpected error occurred.'}
          </p>
          <Button onClick={this.handleReset} variant="outline" size="sm">Go back</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
