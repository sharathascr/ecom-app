import apiClient, { ApiError } from "./apiClient";

const productService = {
  async getProducts({ page = 1, limit = 12, signal } = {}) {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await apiClient.getWithMeta(`/products?${query}`, { signal });
    const products = Array.isArray(response.data)
      ? response.data
      : response.data?.products;

    if (!Array.isArray(products)) {
      throw new ApiError(
        "The products endpoint returned an unexpected response. Verify the current ecommerce API is running at the configured URL.",
        502,
      );
    }

    const totalPages = Number(response.meta?.totalPages);
    return {
      products,
      hasMore: Number.isFinite(totalPages)
        ? page < totalPages
        : products.length === limit,
    };
  },
  getProduct(productId) {
    return apiClient.get(`/products/${encodeURIComponent(productId)}`);
  },
};

export default productService;