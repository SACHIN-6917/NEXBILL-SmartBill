import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg text-text p-6">
          <div className="max-w-md w-full bg-surface border border-border rounded-card p-8 text-center shadow-soft space-y-4">
            <h1 className="font-heading text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-muted">An unexpected UI error occurred. Please reload the page.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
