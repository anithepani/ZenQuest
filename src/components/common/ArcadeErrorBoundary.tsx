import { Component, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback: ReactNode;
  onError?: (error: Error) => void;
}

interface State {
  hasError: boolean;
}

/**
 * Resilient ErrorBoundary wrapping lazy-loaded Arcade chunks.
 * Degrades gracefully back to the calm Zen UI while offering a retry option
 * so users never hit a broken blank screen if a dynamic chunk fails.
 */
export class ArcadeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    this.props.onError?.(error);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="space-y-4">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink-muted"
          >
            <span>Arcade modules couldn&apos;t load right now. You&apos;re safely in Zen Mode.</span>
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line-strong bg-surface-muted px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-surface-hover"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
          {this.props.fallback}
        </div>
      );
    }

    return this.props.children;
  }
}
