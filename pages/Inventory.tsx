import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Store } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Plus, Edit, Trash2, X, Search, Package } from 'lucide-react';

export const Inventory = () => {
  const { 
    products, stores, stock, 
    addProduct, updateProduct, deleteProduct, updateStock,
    showToast 
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    categoria: '',
    preco: '',
    estoque: {} as Record<number, string> // lojaId -> quantidade
  });

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingId(product.id);
      const currentStock: Record<number, string> = {};
      stores.forEach(s => {
        const item = stock.find(st => st.produtoId === product.id && st.lojaId === s.id);
        currentStock[s.id] = item ? item.quantidade.toString() : '0';
      });
      
      setFormData({
        nome: product.nome,
        categoria: product.categoria,
        preco: product.preco.toString(),
        estoque: currentStock
      });
    } else {
      setEditingId(null);
      const emptyStock: Record<number, string> = {};
      stores.forEach(s => emptyStock[s.id] = '0');
      
      setFormData({
        nome: '',
        categoria: '',
        preco: '',
        estoque: emptyStock
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(formData.preco);
    
    if (!formData.nome || !formData.categoria || isNaN(price)) {
      showToast('Preencha os campos obrigatórios corretamente', 'error');
      return;
    }

    const productData = {
      id: editingId || 0, // ID is handled by context for new items
      nome: formData.nome,
      categoria: formData.categoria.toUpperCase(),
      subcategoria: price.toFixed(2), // Legacy compatibility
      preco: price
    };

    if (editingId) {
      updateProduct(productData);
      // Update stock for each store
      stores.forEach(s => {
        const qty = parseInt(formData.estoque[s.id]) || 0;
        updateStock(editingId, s.id, qty);
      });
    } else {
      addProduct(productData);
    }
    
    if (!editingId) {
       setTimeout(() => {
       }, 100);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      deleteProduct(id);
    }
  };

  const filteredProducts = products.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Produtos e Estoque</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Novo Produto</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Buscar por nome ou categoria..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-3">Produto</th>
                <th className="px-6 py-3">Categoria</th>
                <th className="px-6 py-3">Preço</th>
                <th className="px-6 py-3 text-center">Estoque Total</th>
                <th className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map(product => {
                const totalStock = stock
                  .filter(s => s.produtoId === product.id)
                  .reduce((acc, curr) => acc + curr.quantidade, 0);
                  
                const isUnlimited = totalStock > 900000;

                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-gray-900">{product.nome}</td>
                    <td className="px-6 py-4 text-gray-500">
                      <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                        {product.categoria}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-blue-600 font-medium">
                      {formatCurrency(product.preco)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`font-bold ${totalStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {isUnlimited ? '∞ Ilimitado' : totalStock}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleOpenModal(product)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? 'Editar Produto' : 'Novo Produto'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={e => setFormData({...formData, nome: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: SHOT"
                      value={formData.categoria}
                      onChange={e => setFormData({...formData, categoria: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Preço (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.preco}
                      onChange={e => setFormData({...formData, preco: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {editingId && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                    <Package className="w-4 h-4" /> Estoque por Loja
                  </h4>
                  <div className="space-y-3">
                    {stores.map(store => (
                      <div key={store.id} className="flex items-center justify-between">
                        <label className="text-sm text-gray-600">{store.nome}</label>
                        <input
                          type="number"
                          min="0"
                          value={formData.estoque[store.id] || 0}
                          onChange={e => setFormData({
                            ...formData,
                            estoque: { ...formData.estoque, [store.id]: e.target.value }
                          })}
                          className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-right"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {!editingId && (
                 <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                    O estoque poderá ser ajustado após criar o produto.
                 </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};