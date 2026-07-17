import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A192F] flex items-center justify-center p-6" dir="rtl">
          <div className="bg-[#152238] border border-white/10 rounded-3xl p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">عذراً، حدث خطأ غير متوقع</h2>
            <p className="text-gray-400 text-sm mb-6">واجه التطبيق مشكلة. الرجاء المحاولة مرة أخرى.</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-3 rounded-xl hover:bg-opacity-90 transition"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
