import React, { ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RotateCcw, Home, MessageSquare } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo
    });
    console.error('Uncaught boundary error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="surface-dark min-h-screen bg-[#232522] text-[#F7F4ED] flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden font-sans">
          <div className="max-w-xl w-full text-center relative z-10 space-y-8 bg-[#303A42] border border-[#B7A486]/25 p-8 md:p-12 rounded-xl shadow-xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-[#A63A32]/15 border border-[#A63A32]/35 flex items-center justify-center text-[#E08A82]">
                <AlertOctagon size={36} />
              </div>
              <p className="text-xs font-semibold tracking-widest text-[#D4C3A6] uppercase mt-2">Application Notice</p>
            </div>

            <div className="space-y-3">
              <h1 className="font-sans text-2xl md:text-3xl font-semibold tracking-tight text-[#F7F4ED]">Something went unexpected</h1>
              <p className="text-[#F7F4ED]/75 text-sm leading-relaxed">
                An internal state conflict occurred. If this remains persistent, please contact Essential Solar tech support.
              </p>
            </div>

            {/* Error Detail Diagnostic Panel */}
            {this.state.error && (
              <div className="overflow-x-auto text-left bg-[#242C33] border border-[#F7F4ED]/10 rounded-lg p-4 max-h-40 no-scrollbar">
                <p className="text-xs font-semibold text-[#E08A82] font-mono">Error: {this.state.error.message}</p>
                {this.state.errorInfo?.componentStack && (
                  <pre className="text-[10px] text-[#F7F4ED]/65 font-mono mt-2 whitespace-pre-wrap leading-tight">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
              <button
                onClick={this.handleReset}
                className="flex items-center justify-center gap-2 px-6 py-3 border border-[#F7F4ED]/25 hover:bg-[#F7F4ED]/10 text-[#F7F4ED] rounded-md text-xs font-semibold transition-colors cursor-pointer"
              >
                <Home size={14} />
                Return Home
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-[#F7F4ED] hover:bg-[#EAE4D9] text-[#232522] rounded-md text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw size={14} strokeWidth={2.2} />
                Reload Page
              </button>
            </div>

            <div className="pt-2">
              <a 
                href="/contact" 
                className="text-xs text-[#D4C3A6] hover:text-[#F7F4ED] transition-colors inline-flex items-center gap-1 font-medium"
              >
                <MessageSquare size={12} />
                Report this issue to support desk
              </a>
            </div>
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] text-[#F7F4ED]/60 font-mono">
            Essential Solar Jamaica
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
