import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ViewState } from '../types';
import { 
  LayoutDashboard, ShoppingCart, FileText, Package, Users, MapPin, 
  LogOut, Store, Menu, X, Coffee 
} from 'lucide-react';

export const Layout = ({ children }: { children?: React.ReactNode }) => {
  const { currentUser, currentView, navigate, logout, selectedStore, stores } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const isAdmin = currentUser.nivel === 'senior';
  const hasMultipleStores = isAdmin || (currentUser.nivel === 'vendedor' && currentUser.lojasPermitidas.length > 1);

  const navItems: { id: ViewState; label: string; icon: any; roles: string[] }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['senior'] },
    { id: 'vendas', label: 'Vendas', icon: ShoppingCart, roles: ['vendedor', 'senior'] },
    { id: 'relatorio', label: 'Relatório', icon: FileText, roles: ['vendedor', 'senior'] },
    { id: 'estoque', label: 'Produtos/Estoque', icon: Package, roles: ['senior'] },
    { id: 'usuarios', label: 'Usuários', icon: Users, roles: ['senior'] },
    { id: 'lojas', label: 'Lojas', icon: MapPin, roles: ['senior'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(currentUser.nivel));

  const handleNavigate = (view: ViewState) => {
    navigate(view);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-40 md:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-50 h-full w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800">
          <Coffee className="w-8 h-8 text-blue-400" />
          <span className="text-xl font-bold tracking-tight">Gestão Pro</span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {filteredItems.map(item => (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                ${currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          {hasMultipleStores && (
            <button 
              onClick={() => handleNavigate('selecaoLoja')}
              className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-blue-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Store className="w-4 h-4" />
              <span>Trocar Loja</span>
            </button>
          )}
          <button 
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-400 hover:text-white hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 z-10">
          <div className="flex items-center">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg mr-4"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-gray-800">
              {navItems.find(i => i.id === currentView)?.label || 'Sistema'}
            </h1>
            {selectedStore && (
              <span className="hidden sm:flex items-center ml-4 px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full border border-blue-100">
                <Store className="w-3 h-3 mr-2" />
                {selectedStore.nome}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">{currentUser.nome}</p>
              <p className="text-xs text-gray-500 uppercase">{currentUser.nivel}</p>
            </div>
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold">
              {currentUser.nome.charAt(0)}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};