import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public override state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Keep console output safe without leaking personal data (zero PII exists)
    console.error('Kitchen UI boundary caught render error:', error.message, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="error-card" role="alert">
          <h1 className="page-title">Something went wrong in the kitchen view</h1>
          <p className="page-subtitle">
            Your saved pantry, safety preferences, and checklists stay safely
            stored on this device.
          </p>
          <div className="chip-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={this.handleReset}
            >
              Reset Kitchen View
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
