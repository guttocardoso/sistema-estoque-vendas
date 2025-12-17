import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, ShoppingCart, Plus, Minus, CreditCard, Banknote, X, Gift } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { SaleDetail } from '../types';

export const POS = () => {
  const { 
    products, stock, cart, addToCart, removeFromCart, 
    completeSale, selectedStore, currentUser, showToast 
  } = useApp();
  
  const [filterCategory, setFilterCategory] = useState('todos');
  const [filterPrice, setFilterPrice] = useState('todos');
  const [modalOpen, setModalOpen] = useState(false);
  
  // Derived Data
  const categories = useMemo(() => ['todos', ...new Set(products.map(p => p.categoria))], [products]);
  
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const catMatch = filterCategory === 'todos' || p.categoria === filterCategory;
      const priceMatch = filterPrice === 'todos' || p.subcategoria === filterPrice;
      return catMatch && priceMatch;
    });
  }, [products, filterCategory, filterPrice]);

  const prices = useMemo(() => {
    const relevantProducts = filterCategory === 'todos' ? products : products.filter(p => p.categoria === filterCategory);
    return ['todos', ...new Set(relevantProducts.map(p => p.subcategoria))].sort((a: string, b: string) => {
        if(a === 'todos') return -1;
        if(b === 'todos') return 1;
        return parseFloat(a) - parseFloat(b);
    });
  }, [products, filterCategory]);

  const cartTotal = cart.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

  const getStock = (pid: number) => {
    if (!selectedStore) return 0;
    return stock.find(s => s.produtoId === pid && s.lojaId === selectedStore.id)?.quantidade || 0;
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-4">
      {/* Product Grid */}
      <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
        {/* Filters */}
        <div className="p-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => { setFilterCategory(cat); setFilterPrice('todos'); }}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  filterCategory === cat 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {cat === 'todos' ? 'Todos' : cat}
              </button>
            ))}
          </div>
          {filterCategory !== 'todos' && (
             <div className="flex gap-2 overflow-x-auto mt-2 pt-2 border-t border-gray-200 scrollbar-hide">
               {prices.map(price => (
                 <button
                   key={price}
                   onClick={() => setFilterPrice(price)}
                   className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                     filterPrice === price
                       ? 'bg-green-600 text-white shadow-sm'
                       : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                   }`}
                 >
                   {price === 'todos' ? 'Todos Preços' : formatCurrency(parseFloat(price))}
                 </button>
               ))}
             </div>
          )}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredProducts.map(product => {
               const qty = getStock(product.id);
               // Anything above 900,000 is considered "Unlimited" visually
               const isUnlimited = qty > 900000;
               
               return (
                <button
                  key={product.id}
                  disabled={qty <= 0}
                  onClick={() => addToCart(product.id, 1)}
                  className={`
                    relative flex flex-col items-start p-4 rounded-xl border text-left transition-all
                    ${qty <= 0 
                      ? 'bg-gray-100 border-gray-200 opacity-60 cursor-not-allowed' 
                      : 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-md active:scale-95'}
                  `}
                >
                  <div className="flex-1 w-full">
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md mb-2 inline-block">
                      {formatCurrency(product.preco)}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 leading-tight">
                      {product.nome.replace(product.categoria + ' - ', '')}
                    </h3>
                  </div>
                  <div className={`mt-2 text-xs font-medium ${qty > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {isUnlimited ? 'Estoque Ilimitado' : `Estoque: ${qty}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-full lg:w-96 bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-gray-800">Carrinho</h2>
          </div>
          <span className="text-sm text-gray-500">{cart.length} itens</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-20" />
              <p>Carrinho vazio</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex-1 min-w-0 mr-3">
                   <p className="text-sm font-medium text-gray-900 truncate">{item.nome}</p>
                   <p className="text-xs text-gray-500">{formatCurrency(item.preco)} un.</p>
                </div>
                <div className="flex items-center gap-3">
                   <div className="flex items-center bg-white rounded-md border border-gray-200">
                      <button onClick={() => addToCart(item.id, -1)} disabled={item.quantidade <= 1} className="p-1 hover:bg-gray-100 disabled:opacity-30"><Minus className="w-3 h-3"/></button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantidade}</span>
                      <button onClick={() => addToCart(item.id, 1)} className="p-1 hover:bg-gray-100"><Plus className="w-3 h-3"/></button>
                   </div>
                   <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-end mb-4">
            <span className="text-gray-600">Total</span>
            <span className="text-3xl font-bold text-gray-900">{formatCurrency(cartTotal)}</span>
          </div>
          <button 
            onClick={() => setModalOpen(true)}
            disabled={cart.length === 0}
            className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/10 transition-all active:scale-[0.98]"
          >
            Finalizar Venda
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {modalOpen && (
        <PaymentModal 
          total={cartTotal} 
          onClose={() => setModalOpen(false)}
          onConfirm={(details) => {
            if (!selectedStore || !currentUser) return;
            completeSale({
              id: Date.now(), // Generate ID
              data: new Date().toISOString(),
              itens: [...cart],
              total: details.totalFinal || cartTotal, // Use calculated total if adjusted
              formaPagamento: details.metodo,
              vendedor: currentUser.nome,
              loja: selectedStore.nome,
              lojaId: selectedStore.id,
              detalhesPagamento: details.detalhes
            });
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

// Payment Modal Component
const PaymentModal = ({ total, onClose, onConfirm }: { total: number, onClose: () => void, onConfirm: (data: any) => void }) => {
    const [method, setMethod] = useState<'dinheiro' | 'cartao' | 'misto' | 'gorjeta'>('dinheiro');
    const [received, setReceived] = useState<string>(total.toFixed(2));
    const [cardAmount, setCardAmount] = useState<string>('0');
    const [tipAmount, setTipAmount] = useState<string>('0');
    
    const receivedNum = parseFloat(received) || 0;
    const cardNum = parseFloat(cardAmount) || 0;
    const tipNum = parseFloat(tipAmount) || 0;

    const change = method === 'dinheiro' ? receivedNum - total : (method === 'gorjeta' ? receivedNum - (total + tipNum) : 0);
    const isValid = method === 'dinheiro' || method === 'gorjeta' ? change >= 0 : true;

    const cashPart = total - cardNum;
    const mixedChange = receivedNum - cashPart;

    const handleSubmit = () => {
        let details: SaleDetail = {};
        let finalTotal = total;

        if (method === 'dinheiro') details = { troco: change };
        if (method === 'gorjeta') {
            details = { gorjeta: tipNum, troco: change };
            finalTotal += tipNum;
        }
        if (method === 'misto') {
            details = { dinheiro: cashPart, cartao: cardNum, troco: mixedChange };
        }

        let paymentLabel = 'Dinheiro';
        if (method === 'cartao') paymentLabel = 'Cartão';
        if (method === 'misto') paymentLabel = 'Misto';
        if (method === 'gorjeta') paymentLabel = 'Tips'; // Updated Label in History

        onConfirm({ metodo: paymentLabel, detalhes: details, totalFinal: finalTotal });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-lg text-gray-800">Pagamento</h3>
                    <button onClick={onClose}><X className="w-5 h-5 text-gray-500 hover:text-red-500" /></button>
                </div>
                
                <div className="p-6 space-y-6">
                    <div className="text-center">
                        <span className="text-sm text-gray-500">Total a Pagar</span>
                        <div className="text-4xl font-extrabold text-gray-900">{formatCurrency(total)}</div>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                        {[
                            { id: 'dinheiro', icon: Banknote, label: 'Dinheiro' },
                            { id: 'cartao', icon: CreditCard, label: 'Cartão' },
                            { id: 'misto', icon: ShoppingCart, label: 'Misto' },
                            { id: 'gorjeta', icon: Gift, label: 'Tips' } // Changed Label
                        ].map((m) => (
                            <button
                                key={m.id}
                                onClick={() => setMethod(m.id as any)}
                                className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                                    method === m.id 
                                    ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-200' 
                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                <m.icon className="w-6 h-6 mb-1" />
                                <span className="text-xs font-medium">{m.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Dynamic Form Fields */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                        {method === 'dinheiro' && (
                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase">Valor Recebido</label>
                                <input 
                                    type="number" step="0.01" 
                                    className="w-full text-lg font-bold p-2 rounded border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={received} onChange={e => setReceived(e.target.value)}
                                />
                                <div className="mt-2 flex justify-between text-sm">
                                    <span>Troco:</span>
                                    <span className={`font-bold ${change < 0 ? 'text-red-500' : 'text-green-600'}`}>{formatCurrency(change)}</span>
                                </div>
                            </div>
                        )}
                        
                        {method === 'gorjeta' && (
                             <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Valor do Tip</label>
                                    <input type="number" step="0.01" className="w-full p-2 border rounded" value={tipAmount} onChange={e => setTipAmount(e.target.value)} />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Valor Recebido</label>
                                    <input type="number" step="0.01" className="w-full p-2 border rounded" value={received} onChange={e => setReceived(e.target.value)} />
                                </div>
                                <div className="text-right font-bold text-blue-600">Total + Tips: {formatCurrency(total + tipNum)}</div>
                                <div className="text-right text-sm">Troco: {formatCurrency(change)}</div>
                             </div>
                        )}
                        
                         {method === 'misto' && (
                             <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Valor no Cartão</label>
                                    <input type="number" step="0.01" className="w-full p-2 border rounded" value={cardAmount} onChange={e => setCardAmount(e.target.value)} />
                                </div>
                                <div className="text-sm">Falta em Dinheiro: <b>{formatCurrency(Math.max(0, cashPart))}</b></div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Dinheiro Recebido</label>
                                    <input type="number" step="0.01" className="w-full p-2 border rounded" value={received} onChange={e => setReceived(e.target.value)} />
                                </div>
                                <div className="text-right text-sm">Troco: {formatCurrency(mixedChange)}</div>
                             </div>
                        )}

                        {method === 'cartao' && (
                             <div className="text-center text-gray-500 py-2">
                                Confirme o valor na máquina de cartão.
                             </div>
                        )}
                    </div>

                    <button 
                        onClick={handleSubmit}
                        disabled={!isValid}
                        className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 disabled:opacity-50 transition-colors shadow-lg shadow-green-900/10"
                    >
                        Confirmar Pagamento
                    </button>
                </div>
            </div>
        </div>
    );
};