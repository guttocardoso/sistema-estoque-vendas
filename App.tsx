import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Reports } from './pages/Reports';
import { Inventory } from './pages/Inventory';
import { UsersManager, StoresManager } from './pages/Admin';
import { ViewState } from './types';
import { Store as StoreIcon } from 'lucide-react';

// Toast Notification Component
const Toast = () => {
    const { toast } = useApp();
    if (!toast.message || !toast.type) return null;
    
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500'
    };

    return (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 rounded-full text-white shadow-xl ${colors[toast.type]} transition-all animate-bounce-short`}>
            {toast.message}
        </div>
    );
}

// Store Selection Screen
const StoreSelection = () => {
  const { stores, currentUser, selectStore } = useApp();
  const allowed = stores.filter(s => currentUser?.lojasPermitidas.includes(s.id));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Selecione a Loja</h1>
        <p className="text-gray-500 mb-8 text-center">Você tem acesso a {allowed.length} lojas.</p>
        <div className="grid md:grid-cols-2 gap-4">
          {allowed.map(store => (
            <button 
              key={store.id} 
              onClick={() => selectStore(store)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all text-left flex items-start gap-4 group"
            >
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <StoreIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{store.nome}</h3>
                <p className="text-gray-500 text-sm">{store.endereco}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main Router Logic
const AppRouter = () => {
  const { currentView, currentUser } = useApp();

  if (!currentUser) return <Login />;
  if (currentView === 'selecaoLoja') return <StoreSelection />;

  let content;
  switch (currentView) {
    case 'dashboard': content = <Dashboard />; break;
    case 'vendas': content = <POS />; break;
    case 'relatorio': content = <Reports />; break;
    case 'estoque': content = <Inventory />; break;
    case 'usuarios': content = <UsersManager />; break;
    case 'lojas': content = <StoresManager />; break;
    default: content = <Dashboard />;
  }

  return (
    <Layout>
      {content}
    </Layout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <Toast />
    </AppProvider>
  );
}
