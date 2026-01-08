export interface Product {
  id: number;
  name: string;
  description: string; 
  price: number;
  image_url: string;
  category: string;
  stock: number;
  created_at?: string; 
}

export interface CartItem extends Product {
  quantity: number;
}


export type CreateProductInput = Omit<Product, 'id' | 'created_at'>;
export type UpdateProductInput = Partial<CreateProductInput>;