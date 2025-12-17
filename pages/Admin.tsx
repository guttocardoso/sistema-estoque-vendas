import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Store } from '../types';
import { Plus, Trash2, Edit, X, User as UserIcon, Store as StoreIcon } from 'lucide-react';

// --- USERS MANAGEMENT COMPONENT ---
export const UsersManager = () => {
  const { users, stores, addUser, updateUser, deleteUser, currentUser, showToast } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<User>({
    usuario: '',
    nome: '',
    senha: '',
    nivel: 'vendedor',
    lojasPermitidas: []
  });

  const handleOpen = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData(user);
    } else {
      setEditingUser(null);
      setFormData({ usuario: '', nome: '', senha: '', nivel: 'vendedor', lojasPermitidas: [] });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.usuario || !formData.nome || !formData.senha) {
      showToast('Preencha todos os campos', 'error');
      return;
    }
    
    if (formData.nivel === 'vendedor' && formData.lojasPermitidas.length === 0) {
        showToast('Vendedor precisa de pelo menos uma loja', 'error');
        return;
    }

    if (editingUser) {
      updateUser(formData);
    } else {
      addUser(formData);
    }
    setIsModalOpen(false);
  };

  const toggleStorePermission = (storeId: number) => {
    setFormData(prev => {
      const allowed = prev.lojasPermitidas.includes(storeId)
        ? prev.lojasPermitidas.filter(id => id !== storeId)
        : [...prev.lojasPermitidas, storeId];
      return { ...prev, lojasPermitidas: allowed };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Gerenciar Usuários</h2>
        <button onClick={() => handleOpen()} className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700">
          <Plus className="w-5 h-5" /> Novo Usuário
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 font-medium">
            <tr>
              <th className="px-6 py-3">Usuário</th>
              <th className="px-6 py-3">Nome</th>
              <th className="px-6 py-3">Nível</th>
              <th className="px-6 py-3">Lojas</th>
              <th className="px-6 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u.usuario} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium">{u.usuario}</td>
                <td className="px-6 py-4">{u.nome}</td>
                <td className="px-6 py-4 capitalize">{u.nivel}</td>
                <td className="px-6 py-4 text-gray-500">
                  {u.lojasPermitidas.map(lid => stores.find(s => s.id === lid)?.nome).join(', ') || 'Todas/Nenhuma'}
                </td>
                <td className="px-6 py-4 text-right flex justify-end gap-2">
                  <button onClick={() => handleOpen(u)} className="text-blue-600 hover:bg-blue-50 p-2 rounded"><Edit className="w-4 h-4" /></button>
                  {u.usuario !== currentUser?.usuario && (
                    <button onClick={() => { if(confirm('Excluir?')) deleteUser(u.usuario) }} className="text-red-600 hover:bg-red-50 p-2 rounded"><Trash2 className="w-4 h-4" /></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between mb-4">
               <h3 className="font-bold text-lg">{editingUser ? 'Editar' : 'Novo'} Usuário</h3>
               <button onClick={() => setIsModalOpen(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Nome Completo" className="w-full border p-2 rounded" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                <input type="text" placeholder="Usuário (Login)" disabled={!!editingUser} className="w-full border p-2 rounded disabled:bg-gray-100" value={formData.usuario} onChange={e => setFormData({...formData, usuario: e.target.value})} />
                <input type="text" placeholder="Senha" className="w-full border p-2 rounded" value={formData.senha} onChange={e => setFormData({...formData, senha: e.target.value})} />
                <select className="w-full border p-2 rounded" value={formData.nivel} onChange={e => setFormData({...formData, nivel: e.target.value as any})}>
                    <option value="vendedor">Vendedor</option>
                    <option value="senior">Gerente (Senior)</option>
                </select>
                
                <div>
                    <label className="block text-sm font-medium mb-2">Permissão de Lojas</label>
                    <div className="space-y-2">
                        {stores.map(s => (
                            <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={formData.lojasPermitidas.includes(s.id)} 
                                    onChange={() => toggleStorePermission(s.id)}
                                />
                                <span className="text-sm">{s.nome}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Salvar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


// --- STORES MANAGEMENT COMPONENT ---
export const StoresManager = () => {
  const { stores, addStore, updateStore, deleteStore, showToast } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [formData, setFormData] = useState({ nome: '', endereco: '' });

  const handleOpen = (store?: Store) => {
      if (store) {
          setEditingStore(store);
          setFormData({ nome: store.nome, endereco: store.endereco });
      } else {
          setEditingStore(null);
          setFormData({ nome: '', endereco: '' });
      }
      setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.nome || !formData.endereco) {
          showToast('Preencha todos os campos', 'error');
          return;
      }
      if (editingStore) {
          updateStore({ ...editingStore, ...formData });
      } else {
          addStore({ id: 0, ...formData }); // Context handles ID
      }
      setIsModalOpen(false);
  };

  return (
      <div className="space-y-6">
          <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Gerenciar Lojas</h2>
              <button onClick={() => handleOpen()} className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700">
                  <Plus className="w-5 h-5" /> Nova Loja
              </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stores.map(store => (
                  <div key={store.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex justify-between items-start">
                      <div>
                          <div className="flex items-center gap-2 text-blue-600 mb-2">
                              <StoreIcon className="w-5 h-5" />
                              <span className="font-bold">ID: {store.id}</span>
                          </div>
                          <h3 className="font-bold text-lg text-gray-900">{store.nome}</h3>
                          <p className="text-gray-500 text-sm mt-1">{store.endereco}</p>
                      </div>
                      <div className="flex gap-2">
                          <button onClick={() => handleOpen(store)} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => { if(confirm('Excluir loja? Isso não apagará o histórico de vendas.')) deleteStore(store.id) }} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                      </div>
                  </div>
              ))}
          </div>

          {isModalOpen && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-xl p-6 w-full max-w-md">
                      <div className="flex justify-between mb-4">
                          <h3 className="font-bold text-lg">{editingStore ? 'Editar' : 'Nova'} Loja</h3>
                          <button onClick={() => setIsModalOpen(false)}><X className="w-6 h-6 text-gray-400" /></button>
                      </div>
                      <form onSubmit={handleSubmit} className="space-y-4">
                          <input type="text" placeholder="Nome da Loja" className="w-full border p-2 rounded" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                          <input type="text" placeholder="Endereço" className="w-full border p-2 rounded" value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} />
                          <button className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Salvar</button>
                      </form>
                  </div>
              </div>
          )}
      </div>
  );
};
