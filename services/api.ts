import { Product, ProductResponse } from '../types/product';

/**
 * Fetch products from DummyJSON API.
 * Uses standard fetch, async/await, and try/catch.
 */
export async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch('https://dummyjson.com/products?limit=100');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data: ProductResponse = await response.json();
    return data.products;
  } catch (error) {
    console.error('Error fetching products inside getProducts:', error);
    // Return empty array or throw error depending on design
    throw error;
  }
}
