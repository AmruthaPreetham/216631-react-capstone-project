const API_BASE_URL = 'https://dummyjson.com/products';

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  brand?: string;
  category?: string;
  thumbnail?: string;
  stock?: number;
  rating?: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export type ProductFormData = Partial<Product>;

export const productService = {
async getAllProducts(): Promise<Product[]> {
    const response = await fetch(API_BASE_URL);
    const data: ProductsResponse = await response.json();
    return data.products;
},

  async getProductById(id: number): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return response.json();
  },

  async createProduct(product: ProductFormData): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    return response.json();
  },

  async updateProduct(id: number, product: ProductFormData): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    return response.json();
  },

  async deleteProduct(id: number): Promise<{ isDeleted: boolean; id: number } | void> {
    const response = await fetch(`${API_BASE_URL}/${id}`, { method: 'DELETE' });
    try {
      return await response.json();
    } catch {
    }
  },
};
