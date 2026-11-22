import React, { Component, ErrorInfo, ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles/index.css';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#430D1C] text-[#FFF0D5] flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-xl font-bold text-[#FF493D] mb-2">BrownieAI Studio — Safe Recovery</h1>
          <p className="text-xs text-[#FFF0D5]/80 mb-4 font-mono max-w-lg bg-black/40 p-4 rounded-lg border border-white/10">
            {this.state.error?.toString()}
          </p>
          <button
            onClick={() => {
              try { localStorage.clear(); sessionStorage.clear(); } catch(e) {}
              window.location.reload();
            }}
            className="px-5 py-2.5 bg-[#FF493D] text-[#FFF0D5] font-bold text-xs rounded-lg hover:opacity-90 shadow-lg cursor-pointer"
          >
            Clear State &amp; Reload Studio
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function mountStudio() {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    console.warn('#root element not found yet, listening for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', mountStudio);
    return;
  }

  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    );
  } catch (err: any) {
    console.error('Fatal mount error:', err);
    rootElement.innerHTML = `
      <div style="color:#FFF0D5;background:#430D1C;padding:40px;font-family:system-ui,sans-serif;text-align:center;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;">
        <h1 style="color:#FF493D;font-size:22px;font-weight:900;margin-bottom:12px;">BrownieAI Studio — Initialization Notice</h1>
        <p style="max-width:600px;font-size:13px;color:#FFF0D5;opacity:0.85;background:rgba(0,0,0,0.3);padding:14px;border-radius:8px;border:1px solid rgba(255,255,255,0.15);">${err?.message || err}</p>
        <button onclick="try{localStorage.clear();sessionStorage.clear();}catch(e){}window.location.reload(true);" style="margin-top:16px;background:#FF493D;color:#FFF0D5;border:none;padding:12px 24px;border-radius:8px;font-weight:bold;cursor:pointer;font-size:13px;">Reset State &amp; Reload</button>
      </div>
    `;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountStudio);
} else {
  mountStudio();
}
