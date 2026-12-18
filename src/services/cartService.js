import apiClient from "./apiClient";

const cartService = {
  getCart() {
    return apiClient.get("/cart");
  },
  addItem(productId, quantity) {
    return apiClient.post("/cart/items", { productId, quantity });
  },
  mergeItems(items) {
    return apiClient.post("/cart/merge", {
      items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
    });
  },
  updateItem(productId, quantity) {
    return apiClient.patch(`/cart/items/${encodeURIComponent(productId)}`, { quantity });
  },
  removeItem(productId) {
    return apiClient.delete(`/cart/items/${encodeURIComponent(productId)}`);
  },
};

export default cartService;
