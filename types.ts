export type Role = 'vendedor' | 'senior';

export interface Store {
  id: number;
  nome: string;
  endereco: string;
}

export interface Product {
  id: number;
  nome: string;
  categoria: string;
  subcategoria: string; // Used as Price Group in original logic
  preco: number;
}

export interface StockItem {
  produtoId: number;
  lojaId: number;
  quantidade: number;
}

export interface User {
  usuario: string; // Unique ID
  senha?: string;
  nome: string;
  nivel: Role;
  lojasPermitidas: number[]; // IDs of permitted stores
}

export interface CartItem extends Product {
  quantidade: number;
}

export interface SaleDetail {
  dinheiro?: number;
  cartao?: number;
  gorjeta?: number;
  troco?: number;
  desconto?: {
    tipo: 'valor' | 'porcentagem';
    valor: number;
  };
}

export interface Sale {
  id: number;
  data: string; // ISO String
  itens: CartItem[];
  total: number;
  formaPagamento: string;
  vendedor: string;
  loja: string;
  lojaId: number;
  detalhesPagamento: SaleDetail;
}

export type ViewState = 'login' | 'selecaoLoja' | 'dashboard' | 'vendas' | 'relatorio' | 'estoque' | 'usuarios' | 'lojas';
