import { Product, Store, User, StockItem } from './types';

export const INITIAL_STORES: Store[] = [
  { id: 1, nome: 'Loja 1 - Centro', endereco: 'Rua Principal, 100' },
  { id: 2, nome: 'Loja 2 - Shopping', endereco: 'Av. das Nações, 500' },
  { id: 3, nome: 'Loja 3 - Bairro Sul', endereco: 'Rua do Comércio, 30' }
];

export const INITIAL_USERS: User[] = [
  { usuario: 'vendedor', senha: '123', nome: 'João Vendedor', nivel: 'vendedor', lojasPermitidas: [1, 2] },
  { usuario: 'senior', senha: '123', nome: 'Maria Gerente', nivel: 'senior', lojasPermitidas: [1, 2, 3] }
];

// Initial products list from original code
export const INITIAL_PRODUCTS: Product[] = [
    { id: 1, nome: 'SHOT - BLACK RUSSIAN', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 2, nome: 'SHOT - TEQUILA', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 3, nome: 'SHOT - K.O.', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 4, nome: 'SHOT - LICOR 43', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 5, nome: 'SHOT - JAGERMEISTER', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 6, nome: 'SHOT - LEMON DROP', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 7, nome: 'SHOT - KENTUCKY LEMONADE', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 8, nome: 'SHOT - LICOR BEIRÃO', categoria: 'SHOT', subcategoria: '3.00', preco: 3.00 },
    { id: 9, nome: 'COCKTAIL - GIN TONIC', categoria: 'COCKTAIL', subcategoria: '5.00', preco: 5.00 },
    { id: 10, nome: 'COCKTAIL - PORTONICA', categoria: 'COCKTAIL', subcategoria: '5.00', preco: 5.00 },
    { id: 11, nome: 'COCKTAIL - CUBA LIBRE', categoria: 'COCKTAIL', subcategoria: '5.00', preco: 5.00 },
    { id: 12, nome: 'COCKTAIL - SANGRIA', categoria: 'COCKTAIL', subcategoria: '5.00', preco: 5.00 },
    { id: 13, nome: 'COCKTAIL - TINTO VERANO', categoria: 'COCKTAIL', subcategoria: '5.00', preco: 5.00 },
    { id: 14, nome: 'COCKTAIL - WHISKEY COLA', categoria: 'COCKTAIL', subcategoria: '5.00', preco: 5.00 },
    { id: 15, nome: 'COCKTAIL - MOJITO', categoria: 'COCKTAIL', subcategoria: '6.00', preco: 6.00 },
    { id: 16, nome: 'COCKTAIL - CAIPIRINHA', categoria: 'COCKTAIL', subcategoria: '6.00', preco: 6.00 },
    { id: 17, nome: 'COCKTAIL - CAIPIROSKA', categoria: 'COCKTAIL', subcategoria: '6.00', preco: 6.00 },
    { id: 18, nome: 'COCKTAIL - CAIPIBEIRÃO', categoria: 'COCKTAIL', subcategoria: '6.00', preco: 6.00 },
    { id: 19, nome: 'COCKTAIL - CAIPIBLACK', categoria: 'COCKTAIL', subcategoria: '6.00', preco: 6.00 },
    { id: 20, nome: 'COCKTAIL - CAIPIROL', categoria: 'COCKTAIL', subcategoria: '6.00', preco: 6.00 },
    { id: 21, nome: 'HOT DRINK - HOT WINE', categoria: 'HOT DRINK', subcategoria: '4.00', preco: 4.00 },
    { id: 22, nome: 'HOT DRINK - IRISH COFFEE', categoria: 'HOT DRINK', subcategoria: '5.00', preco: 5.00 },
    { id: 23, nome: 'HOT DRINK - HOT CHOCOLATE C/ RUM', categoria: 'HOT DRINK', subcategoria: '5.00', preco: 5.00 },
    { id: 24, nome: 'HOT DRINK - COFFEE', categoria: 'HOT DRINK', subcategoria: '1.00', preco: 1.00 },
    { id: 25, nome: 'WINE CUP - WHITE', categoria: 'WINE CUP', subcategoria: '3.00', preco: 3.00 },
    { id: 26, nome: 'WINE CUP - ROSE', categoria: 'WINE CUP', subcategoria: '3.00', preco: 3.00 },
    { id: 27, nome: 'WINE CUP - RED', categoria: 'WINE CUP', subcategoria: '3.00', preco: 3.00 },
    { id: 28, nome: 'WINE CUP - GREEN', categoria: 'WINE CUP', subcategoria: '3.00', preco: 3.00 },
    { id: 29, nome: 'PORT WINE CUP - WHITE/RUBY/TAWNY', categoria: 'PORT WINE CUP', subcategoria: '4.00', preco: 4.00 },
    { id: 30, nome: 'PORT WINE CUP - PINK', categoria: 'PORT WINE CUP', subcategoria: '5.00', preco: 5.00 },
    { id: 31, nome: 'PORT WINE CUP - RESERVE', categoria: 'PORT WINE CUP', subcategoria: '6.00', preco: 6.00 },
    { id: 32, nome: 'OTHER - WATER', categoria: 'OTHER', subcategoria: '1.50', preco: 1.50 },
    { id: 33, nome: 'OTHER - SOFT DRINKS', categoria: 'OTHER', subcategoria: '2.00', preco: 2.00 },
];

// Helper to generate initial stock (Massive amount for "Unlimited" feel)
export const generateInitialStock = (products: Product[], stores: Store[]): StockItem[] => {
    const stock: StockItem[] = [];
    products.forEach(p => {
        stores.forEach(s => {
            stock.push({ produtoId: p.id, lojaId: s.id, quantidade: 1000000 }); // 1 Million units = Unlimited
        });
    });
    return stock;
};