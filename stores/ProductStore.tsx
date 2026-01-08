import { create } from 'zustand';
import { Product } from '../types';
import { supabase } from '../lib/supabase'; 

interface ProductStore {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchProducts: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: number, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  updateStock: (productId: number, newStock: number) => Promise<void>; // Tambahkan ini di interface
}

export const useProductStore = create<ProductStore>((set, get) => ({
  products: [],
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      set({ error: error.message, isLoading: false });
    } else {
      set({ products: data as Product[], isLoading: false });
    }
  },

  addProduct: async (newProduct) => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from('products')
      .insert([newProduct])
      .select();

    if (error) {
      set({ error: error.message, isLoading: false });
    } else if (data) {
      set({ 
        products: [data[0] as Product, ...get().products], 
        isLoading: false 
      });
    }
  },

  updateProduct: async (id, updatedProduct) => {
    const { error } = await supabase
      .from('products')
      .update(updatedProduct)
      .eq('id', id);

    if (error) {
      set({ error: error.message });
    } else {
      set({
        products: get().products.map((p) => (p.id === id ? { ...p, ...updatedProduct } : p)),
      });
    }
  },

  deleteProduct: async (id) => {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      set({ error: error.message });
    } else {
      set({
        products: get().products.filter((p) => p.id !== id),
      });
    }
  },

  // Implementasi updateStock di dalam store
  updateStock: async (productId, newStock) => {
    const { error } = await supabase
      .from('products')
      .update({ stock: newStock })
      .eq('id', productId);
    
    if (error) {
      set({ error: error.message });
      throw error;
    } else {
      // Update state local agar angka stok di layar langsung berubah tanpa refresh
      set({
        products: get().products.map((p) => 
          p.id === productId ? { ...p, stock: newStock } : p
        ),
      });
    }
  },
}));