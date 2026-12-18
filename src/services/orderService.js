import apiClient from "./apiClient";

const orderService = {
  createCheckout(checkoutKey) {
    return apiClient.post("/orders/checkout", { checkoutKey });
  },
  getOrder(orderId) {
    return apiClient.get(`/orders/${encodeURIComponent(orderId)}`);
  },
};

export default orderService;
