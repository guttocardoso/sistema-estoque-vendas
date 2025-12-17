import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';
import { Calendar, Filter, DollarSign, CreditCard, Banknote, Download } from 'lucide-react';

export const Reports = () => {
  const { sales, stores, currentUser, selectedStore } = useApp();
  
  // Filters State
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [periodPreset, setPeriodPreset] = useState<'dia' | 'mes' | 'ano' | 'custom'>('mes');

  const isAdmin = currentUser?.nivel === 'senior';

  // Apply Filters
  const filteredSales = useMemo(() => {
    let result = sales;

    // 1. Store Filter
    if (!isAdmin && selectedStore) {
       result = result.filter(s => s.lojaId === selectedStore.id);
    } else if (isAdmin && storeFilter !== 'all') {
       result = result.filter(s => s.lojaId === parseInt(storeFilter));
    }

    // 2. Date Filter
    const now = new Date();
    if (periodPreset !== 'custom') {
      result = result.filter(s => {
        const d = new Date(s.data);
        if (periodPreset === 'dia') return d.toDateString() === now.toDateString();
        if (periodPreset === 'mes') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        if (periodPreset === 'ano') return d.getFullYear() === now.getFullYear();
        return true;
      });
    } else if (dateRange.start && dateRange.end) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      end.setHours(23, 59, 59, 999);
      result = result.filter(s => {
        const d = new Date(s.data);
        return d >= start && d <= end;
      });
    }

    return result.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
  }, [sales, isAdmin, currentUser, storeFilter, periodPreset, dateRange, selectedStore]);

  // Calculate Stats
  const stats = useMemo(() => {
    let total = 0;
    let dinheiro = 0;
    let cartao = 0;
    let gorjetas = 0;

    filteredSales.forEach(sale => {
      total += sale.total;
      
      const details = sale.detalhesPagamento || {};
      
      if (details.dinheiro || details.cartao || details.gorjeta) {
         dinheiro += details.dinheiro || 0;
         cartao += details.cartao || 0;
         gorjetas += details.gorjeta || 0;
      } else {
         if (sale.formaPagamento.toLowerCase().includes('dinheiro')) dinheiro += sale.total;
         else if (sale.formaPagamento.toLowerCase().includes('cartão') || sale.formaPagamento.toLowerCase().includes('crédito') || sale.formaPagamento.toLowerCase().includes('débito')) cartao += sale.total;
         else if (sale.formaPagamento.toLowerCase().includes('gorjeta') || sale.formaPagamento.toLowerCase().includes('tips')) {
             gorjetas += sale.total; 
         }
      }
    });

    return { total, dinheiro, cartao, gorjetas, count: filteredSales.length };
  }, [filteredSales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Relatório de Vendas</h2>
        
        {/* Quick Filters */}
        <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
          {['dia', 'mes', 'ano', 'custom'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriodPreset(p as any)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                periodPreset === p 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p === 'dia' ? 'Hoje' : p === 'mes' ? 'Este Mês' : p === 'ano' ? 'Este Ano' : 'Período'}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 items-end">
        {isAdmin && (
          <div className="flex-1 w-full md:w-auto">
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Loja</label>
            <select 
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
            >
              <option value="all">Todas as Lojas</option>
              {stores.map(s => (
                <option key={s.id} value={s.id}>{s.nome}</option>
              ))}
            </select>
          </div>
        )}

        {periodPreset === 'custom' && (
          <>
            <div className="flex-1 w-full md:w-auto">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Início</label>
              <input 
                type="date" 
                value={dateRange.start}
                onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="flex-1 w-full md:w-auto">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Fim</label>
              <input 
                type="date" 
                value={dateRange.end}
                onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </>
        )}
        
        <div className="flex-1"></div> {/* Spacer */}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Vendas Totais</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.total)}</h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">{stats.count} transações</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Em Dinheiro</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.dinheiro)}</h3>
            </div>
            <div className="p-3 bg-green-50 rounded-lg text-green-600">
              <Banknote className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Em Cartão</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.cartao)}</h3>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Tips</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(stats.gorjetas)}</h3>
            </div>
            <div className="p-3 bg-pink-50 rounded-lg text-pink-600">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-800">Detalhamento</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Data/Hora</th>
                <th className="px-6 py-3">Loja</th>
                <th className="px-6 py-3">Vendedor</th>
                <th className="px-6 py-3">Forma Pagto</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSales.map(sale => (
                <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">#{sale.id}</td>
                  <td className="px-6 py-4 text-gray-900">
                    {new Date(sale.data).toLocaleDateString()} <span className="text-gray-400 text-xs ml-1">{new Date(sale.data).toLocaleTimeString()}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{sale.loja}</td>
                  <td className="px-6 py-4 text-gray-600">{sale.vendedor}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                      {sale.formaPagamento}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">{formatCurrency(sale.total)}</td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">Nenhum registro encontrado para os filtros selecionados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};