import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Store, Product, Sale, StockItem, ViewState, CartItem } from '../types';
import { INITIAL_PRODUCTS, INITIAL_STORES, INITIAL_USERS, generateInitialStock } from '../constants';

interface AppContextProps {
  // Data
  users: User[];
  stores: Store[];
  products: Product[];
  sales: Sale[];
  stock: StockItem[];
  
  // Session State
  currentUser: User | null;
  selectedStore: Store | null;
  currentView: ViewState;
  
  // Cart State
  cart: CartItem[];
  
  // Actions
  login: (u: User) => void;
  logout: () => void;
  selectStore: (s: Store) => void;
  navigate: (view: ViewState) => void;
  
  // Data Manipulation
  addToCart: (productId: number, qty: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  completeSale: (saleData: Sale) => void;
  
  addProduct: (p: Product) => void;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: number) => void;
  updateStock: (productId: number, lojaId: number, qty: number) => void;
  
  addUser: (u: User) => void;
  updateUser: (u: User) => void;
  deleteUser: (username: string) => void;
  
  addStore: (s: Store) => void;
  updateStore: (s: Store) => void;
  deleteStore: (id: number) => void;
  
  // Notifications
  toast: { message: string; type: 'success' | 'error' | 'info' | null };
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider = ({ children }: { children?: ReactNode }) => {
  // --- Persisted State ---
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('app_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [stores, setStores] = useState<Store[]>(() => {
    const saved = localStorage.getItem('app_stores');
    return saved ? JSON.parse(saved) : INITIAL_STORES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('app_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('app_sales');
    return saved ? JSON.parse(saved) : [];
  });

  const [stock, setStock] = useState<StockItem[]>(() => {
    const saved = localStorage.getItem('app_stock');
    return saved ? JSON.parse(saved) : generateInitialStock(INITIAL_PRODUCTS, INITIAL_STORES);
  });

  // --- Session State ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('login');
  
  // --- Cart State ---
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // --- Toast ---
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | null }>({ message: '', type: null });

  // --- Effects to Save Data ---
  useEffect(() => localStorage.setItem('app_users', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('app_stores', JSON.stringify(stores)), [stores]);
  useEffect(() => localStorage.setItem('app_products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('app_sales', JSON.stringify(sales)), [sales]);
  useEffect(() => localStorage.setItem('app_stock', JSON.stringify(stock)), [stock]);

  // --- Actions ---
  const showToast = (msg: string, type: 'success' | 'error' | 'info') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast({ message: '', type: null }), 3000);
  };

  const login = (user: User) => {
    setCurrentUser(user);
    if (user.nivel === 'vendedor') {
      const allowedStores = stores.filter(s => user.lojasPermitidas.includes(s.id));
      if (allowedStores.length === 1) {
        selectStore(allowedStores[0]);
      } else {
        navigate('selecaoLoja');
      }
    } else {
      navigate('dashboard');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setSelectedStore(null);
    setCurrentView('login');
    setCart([]);
  };

  const selectStore = (store: Store) => {
    setSelectedStore(store);
    navigate('vendas');
  };

  const navigate = (view: ViewState) => setCurrentView(view);

  // --- Cart Logic ---
  const addToCart = (productId: number, qty: number) => {
    if (!selectedStore) return;
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const currentStock = stock.find(s => s.produtoId === productId && s.lojaId === selectedStore.id)?.quantidade || 0;
    const existingItem = cart.find(i => i.id === productId);
    const currentQtyInCart = existingItem ? existingItem.quantidade : 0;

    if (currentQtyInCart + qty > currentStock) {
      showToast(`Estoque insuficiente! Disponível: ${currentStock}`, 'error');
      return;
    }

    setCart(prev => {
      if (existingItem) {
        return prev.map(i => i.id === productId ? { ...i, quantidade: i.quantidade + qty } : i);
      }
      return [...prev, { ...product, quantidade: qty }];
    });
    showToast('Adicionado ao carrinho', 'success');
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(i => i.id !== productId));
  };

  const clearCart = () => setCart([]);

  const completeSale = (saleData: Sale) => {
    // Deduct stock
    const newStock = stock.map(item => {
      const cartItem = saleData.itens.find(i => i.id === item.produtoId);
      if (cartItem && item.lojaId === saleData.lojaId) {
        return { ...item, quantidade: item.quantidade - cartItem.quantidade };
      }
      return item;
    });

    setStock(newStock);
    setSales(prev => [...prev, saleData]);
    clearCart();
    showToast(`Venda finalizada! Total: € ${saleData.total.toFixed(2)}`, 'success');
  };

  // --- CRUD Operations ---
  const addProduct = (p: Product) => {
    const newId = products.length > 0 ? Math.max(...products.map(prod => prod.id)) + 1 : 1;
    const newProduct = { ...p, id: newId };
    setProducts(prev => [...prev, newProduct]);
    
    // Initialize stock for new product
    const newStockItems = stores.map(s => ({ produtoId: newId, lojaId: s.id, quantidade: 0 }));
    setStock(prev => [...prev, ...newStockItems]);
    showToast('Produto adicionado', 'success');
  };

  const updateProduct = (p: Product) => {
    setProducts(prev => prev.map(prod => prod.id === p.id ? p : prod));
    showToast('Produto atualizado', 'success');
  };

  const deleteProduct = (id: number) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setStock(prev => prev.filter(s => s.produtoId !== id));
    showToast('Produto excluído', 'success');
  };

  const updateStock = (productId: number, lojaId: number, qty: number) => {
    setStock(prev => {
      const exists = prev.find(s => s.produtoId === productId && s.lojaId === lojaId);
      if (exists) {
        return prev.map(s => (s.produtoId === productId && s.lojaId === lojaId) ? { ...s, quantidade: qty } : s);
      }
      return [...prev, { produtoId: productId, lojaId: lojaId, quantidade: qty }];
    });
  };

  const addUser = (u: User) => {
     if (users.find(user => user.usuario === u.usuario)) {
         showToast('Usuário já existe', 'error');
         return;
     }
     setUsers(prev => [...prev, u]);
     showToast('Usuário criado', 'success');
  };

  const updateUser = (u: User) => {
      setUsers(prev => prev.map(user => user.usuario === u.usuario ? u : user));
      showToast('Usuário atualizado', 'success');
  };

  const deleteUser = (username: string) => {
      setUsers(prev => prev.filter(u => u.usuario !== username));
      showToast('Usuário removido', 'success');
  };
  
  const addStore = (s: Store) => {
      const newId = stores.length > 0 ? Math.max(...stores.map(st => st.id)) + 1 : 1;
      const newStore = { ...s, id: newId };
      setStores(prev => [...prev, newStore]);
      // Init stock for existing products in new store
      const newStockItems = products.map(p => ({ produtoId: p.id, lojaId: newId, quantidade: 0 }));
      setStock(prev => [...prev, ...newStockItems]);
      showToast('Loja adicionada', 'success');
  };

  const updateStore = (s: Store) => {
      setStores(prev => prev.map(st => st.id === s.id ? s : st));
      showToast('Loja atualizada', 'success');
  };

  const deleteStore = (id: number) => {
      setStores(prev => prev.filter(s => s.id !== id));
      setStock(prev => prev.filter(s => s.lojaId !== id));
      showToast('Loja removida', 'success');
  };

  return (
    <AppContext.Provider value={{
      users, stores, products, sales, stock,
      currentUser, selectedStore, currentView, cart,
      login, logout, selectStore, navigate,
      addToCart, removeFromCart, clearCart, completeSale,
      addProduct, updateProduct, deleteProduct, updateStock,
      addUser, updateUser, deleteUser,
      addStore, updateStore, deleteStore,
      toast, showToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};