const BASE_URL = import.meta.env.VITE_API_URL as string;

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export interface Product {
  asin: string;
  title: string;
  brand: string;
  description: string;
  final_price: number;
  initial_price: number;
  currency: string;
  rating: number;
  reviews_count: number;
  image_url: string;
  category: string;
  availability: string;
}

export interface ProductsPage {
  items: Product[];
  count: number;
  nextToken?: string;
}

export interface RecommendationItem {
  itemId: string;
  score?: number;
}

// Products
export const fetchProducts = (limit = 20, nextToken?: string) => {
  const params = new URLSearchParams({ limit: String(limit) });
  if (nextToken) params.set('nextToken', nextToken);
  return get<ProductsPage>(`/products?${params}`);
};

export const fetchProduct = (asin: string) =>
  get<Product>(`/products/${asin}`);

// Recommendations
export const fetchTopPicks = (userId?: string, limit = 8) => {
  const params = new URLSearchParams({ limit: String(limit) });
  if (userId) params.set('userId', userId);
  return get<{ items: RecommendationItem[] }>(`/recommendations/top-picks?${params}`);
};

export const fetchUserRecommendations = (userId: string, limit = 8) =>
  get<{ userId: string; items: RecommendationItem[] }>(
    `/recommendations/user/${userId}?limit=${limit}`
  );

export const fetchSimilarItems = (itemId: string, limit = 4) =>
  get<{ itemId: string; items: RecommendationItem[] }>(
    `/recommendations/similar/${itemId}?limit=${limit}`
  );
