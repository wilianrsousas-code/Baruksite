import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado na interface.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('BARUK TIGERS ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#101010] text-white p-6">
          <div className="max-w-lg w-full border border-white/15 bg-[#1C1C1E] p-8 rounded-lg">
            <h1 className="font-display text-xl font-bold text-white mb-2">
              Algo não saiu como esperado
            </h1>
            <p className="text-sm text-white/75 leading-relaxed mb-6">
              Detectamos uma falha temporária ao carregar esta seção. Você pode recarregar a página
              ou retornar ao início do portal BARUK TIGERS.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 text-sm font-semibold bg-[#FF7900] text-white rounded-md hover:bg-[#FF5100] transition-colors cursor-pointer"
              >
                Recarregar página
              </button>
              <a
                href="/"
                className="px-4 py-2.5 text-sm font-semibold border border-white/20 text-white rounded-md hover:bg-white/10 transition-colors"
              >
                Voltar ao início
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
