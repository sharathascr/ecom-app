import apiClient, { ApiError } from "./apiClient";

const productService = {
  async getProducts({
    page = 1,
    limit = 12,
    search,
    category,
    minPrice,
    maxPrice,
    sortBy = "createdAt",
    order = "desc",
    signal,
  } = {}) {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sortBy,
      order,
    });
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (minPrice !== undefined) query.set("minPrice", String(minPrice));
    if (maxPrice !== undefined) query.set("maxPrice", String(maxPrice));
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
      total: Number.isFinite(Number(response.meta?.total))
        ? Number(response.meta.total)
        : products.length,
      hasMore: Number.isFinite(totalPages)
        ? page < totalPages
        : products.length === limit,
    };
  },
  getCategories() {
    return apiClient.get("/products/categories");
  },
  getProduct(productId) {
    return apiClient.get(`/products/${encodeURIComponent(productId)}`);
  },
};

export default productService;