import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { Cart } from '@/types/catalog';

interface AddToCartInput {
  productId: string;
  accessToken: string;
  quantity?: number;
  size?: string;
}

async function addToCart({ productId, accessToken, quantity = 1, size }: AddToCartInput) {
  const carts = await apiClient<Cart[]>('/carts', {
    method: 'GET',
    accessToken,
    authenticated: true,
  });
  const productAlreadyInCart = carts.some((cart) =>
    cart.cart_items.some(
      (item) =>
        item.productId === productId && item.selectedSize === (size ?? null),
    ),
  );

  await apiClient(`/products/${productId}/cart`, {
    method: 'POST',
    accessToken,
    authenticated: true,
    body: { quantity, ...(size ? { size } : {}) },
  });

  return { productAlreadyInCart };
}

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addToCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['carts-count'] });
    },
  });
}
