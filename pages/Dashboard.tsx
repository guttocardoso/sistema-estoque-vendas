import React from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, DollarSign, Package, CreditCard } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export const Dashboard = () => {
  const { sales, stock } = useApp();

  // Simple monthly stats calculation
  const currentMonth = new Date().getMonth();
  const monthlySales = sales.filter(s => new Date(s.data).getMonth() === currentMonth);
  
  const totalRevenue = monthlySales.reduce((acc, curr) => acc + curr.total, 0);
  const totalTx = monthlySales.length;
  const totalStock = stock.reduce((acc, curr) => acc + curr.quantidade, 0);
  
  const cardSales = monthlySales.filter(s => s.formaPagamento.includes('Cartão') || s.formaPagamento.includes('Crédito') || s.formaPagamento.includes('Débito'));
  const cardRevenue = cardSales.reduce((acc, curr) => acc + curr.total, 0); // Simplified for Mixed

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Visão Geral</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Faturamento Mensal" value={formatCurrency(totalRevenue)} icon={DollarSign} color="bg-green-500" />
        <StatCard title="Vendas Realizadas" value={totalTx} icon={TrendingUp} color="bg-blue-500" />
        <StatCard title="Itens em Estoque" value={totalStock} icon={Package} color="bg-yellow-500" />
        <StatCard title="Receita Cartão" value={formatCurrency(cardRevenue)} icon={CreditCard} color="bg-purple-500" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Últimas Vendas</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500">
                <th className="pb-3 font-medium">Data</th>
                <th className="pb-3 font-medium">Loja</th>
                <th className="pb-3 font-medium">Vendedor</th>
                <th className="pb-3 font-medium">Pagamento</th>
                <th className="pb-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sales.slice(-5).reverse().map(sale => (
                <tr key={sale.id} className="group hover:bg-gray-50 transition-colors">
                  <td className="py-3 text-gray-600">{new Date(sale.data).toLocaleDateString()} {new Date(sale.data).toLocaleTimeString()}</td>
                  <td className="py-3 text-gray-800 font-medium">{sale.loja}</td>
                  <td className="py-3 text-gray-600">{sale.vendedor}</td>
                  <td className="py-3">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      {sale.formaPagamento}
                    </span>
                  </td>
                  <td className="py-3 text-right font-bold text-gray-900">{formatCurrency(sale.total)}</td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">Nenhuma venda registrada ainda.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
