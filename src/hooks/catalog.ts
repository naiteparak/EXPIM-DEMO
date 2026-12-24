import { createContext, useContext } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Product } from '../lib/contracts';

export const Catalog = createContext<Product[]>([]);
export function useProductName() {
  const products = useContext(Catalog);
  return (id: string) => products.find((p) => p.id === id)?.name ?? id;
}
export function useNewProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (name: string): Promise<Product> => {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      return result;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['report'] }),
  });
}

export function useProductStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (status: Pick<Product, 'id' | 'archived'>) => {
      const res = await fetch('/api/products/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(status),
      });
      if (!res.ok) throw Error((await res.json()).error);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['report'] }),
  });
}
