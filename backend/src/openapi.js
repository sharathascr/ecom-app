const errorResponse = {
  description: "Request failed",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          errors: { type: "array", items: { type: "object" } },
        },
      },
    },
  },
};

const response = (description) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: {},
          meta: { type: "object" },
        },
        required: ["success", "message", "data"],
      },
    },
  },
});

const bearer = [{ bearerAuth: [] }];

export default {
  openapi: "3.0.3",
  info: {
    title: "Ecommerce API",
    version: "1.0.0",
    description: "API for authentication, product catalog, customer carts, and Stripe checkout.",
  },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    responses: { Error: errorResponse },
  },
  paths: {
    "/health": { get: { summary: "Health check", responses: { 200: response("Service health") } } },
    "/auth/register": { post: { summary: "Create a customer account", responses: { 201: response("Account created"), 422: errorResponse } } },
    "/auth/login": { post: { summary: "Sign in", responses: { 200: response("Signed in"), 401: errorResponse } } },
    "/auth/refresh": { post: { summary: "Refresh access and refresh tokens", responses: { 200: response("Tokens refreshed"), 401: errorResponse } } },
    "/auth/logout": { post: { summary: "Sign out and revoke existing tokens", security: bearer, responses: { 200: response("Signed out"), 401: errorResponse } } },
    "/auth/me": {
      get: { summary: "Get current profile", security: bearer, responses: { 200: response("Profile"), 401: errorResponse } },
      patch: { summary: "Update current profile", security: bearer, responses: { 200: response("Updated profile"), 422: errorResponse } },
    },
    "/auth/password": { patch: { summary: "Change password", security: bearer, responses: { 200: response("Password changed"), 401: errorResponse } } },
    "/products": {
      get: {
        summary: "Search and list products",
        parameters: [
          { in: "query", name: "page", schema: { type: "integer", minimum: 1 } },
          { in: "query", name: "limit", schema: { type: "integer", minimum: 1, maximum: 100 } },
          { in: "query", name: "search", schema: { type: "string" } },
          { in: "query", name: "category", schema: { type: "string" } },
          { in: "query", name: "minPrice", schema: { type: "number", minimum: 0 } },
          { in: "query", name: "maxPrice", schema: { type: "number", minimum: 0 } },
          { in: "query", name: "sortBy", schema: { type: "string", enum: ["name", "price", "createdAt", "rating"] } },
          { in: "query", name: "order", schema: { type: "string", enum: ["asc", "desc"] } },
        ],
        responses: { 200: response("Product page"), 422: errorResponse },
      },
      post: { summary: "Create a product (admin)", security: bearer, responses: { 201: response("Product created"), 403: errorResponse } },
    },
    "/products/categories": { get: { summary: "Get active product categories", responses: { 200: response("Categories") } } },
    "/products/{id}": {
      get: { summary: "Get product details", parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { 200: response("Product"), 404: errorResponse } },
      patch: { summary: "Update a product (admin)", security: bearer, parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { 200: response("Updated product"), 403: errorResponse } },
      delete: { summary: "Delete a product (admin)", security: bearer, parameters: [{ in: "path", name: "id", required: true, schema: { type: "string" } }], responses: { 204: { description: "Deleted" }, 403: errorResponse } },
    },
    "/cart": {
      get: { summary: "Get the authenticated user's cart", security: bearer, responses: { 200: response("Cart"), 401: errorResponse } },
      delete: { summary: "Clear the authenticated user's cart", security: bearer, responses: { 200: response("Cleared cart"), 401: errorResponse } },
    },
    "/cart/items": { post: { summary: "Add product to cart", security: bearer, responses: { 200: response("Updated cart"), 409: errorResponse } } },
    "/cart/merge": { post: { summary: "Merge guest cart into the authenticated user's cart", security: bearer, responses: { 200: response("Merged cart"), 409: errorResponse } } },
    "/cart/items/{productId}": {
      patch: { summary: "Set cart item quantity", security: bearer, parameters: [{ in: "path", name: "productId", required: true, schema: { type: "string" } }], responses: { 200: response("Updated cart"), 409: errorResponse } },
      delete: { summary: "Remove cart item", security: bearer, parameters: [{ in: "path", name: "productId", required: true, schema: { type: "string" } }], responses: { 200: response("Updated cart"), 404: errorResponse } },
    },
    "/orders/checkout": {
      post: {
        summary: "Reserve inventory and create a Stripe PaymentIntent",
        security: bearer,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["checkoutKey"],
                properties: { checkoutKey: { type: "string", format: "uuid" } },
              },
            },
          },
        },
        responses: { 201: response("Checkout session"), 409: errorResponse, 401: errorResponse },
      },
    },
    "/orders/{orderId}": {
      get: {
        summary: "Get the authenticated user's order",
        security: bearer,
        parameters: [{ in: "path", name: "orderId", required: true, schema: { type: "string" } }],
        responses: { 200: response("Order"), 404: errorResponse, 401: errorResponse },
      },
    },
    "/orders/webhook": {
      post: {
        summary: "Receive a signed Stripe event",
        description: "Requires Stripe-Signature verification over the unparsed request body.",
        responses: { 200: { description: "Event accepted" }, 400: errorResponse },
      },
    },
  },
};
