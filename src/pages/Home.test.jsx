import { configureStore } from "@reduxjs/toolkit";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./Home";
import { cartSlice } from "../store/slices/cartSlice";
import { filterSlice } from "../store/slices/filterSlice";
import productService from "../services/productService";

vi.mock("../services/productService", () => ({
  default: {
    getCategories: vi.fn(),
    getProducts: vi.fn(),
  },
}));

const image = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

function createProducts(count, offset = 0, category = "Electronics") {
  return Array.from({ length: count }, (_, index) => ({
    id: offset + index + 1,
    name: `Product ${offset + index + 1}`,
    description: "Catalog test product",
    category,
    price: 20 + offset + index,
    currency: "USD",
    brand: "Test",
    rating: 4,
    reviews: 1,
    stock: 5,
    discountPercentage: 0,
    image,
    tags: [],
  }));
}

function renderHome() {
  const store = configureStore({
    reducer: {
      cart: cartSlice.reducer,
      filter: filterSlice.reducer,
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    </Provider>,
  );
}

let observers;

afterEach(cleanup);

beforeEach(() => {
  observers = [];
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
      observers.push(this);
    }

    observe() {}

    disconnect() {}

    trigger() {
      this.callback([{ isIntersecting: true }]);
    }
  };
  productService.getCategories.mockResolvedValue(["Electronics", "Other"]);
});

describe("Home catalog", () => {
  it("loads the next product page when the scroll sentinel is reached", async () => {
    productService.getProducts.mockImplementation(async ({ page }) => ({
      products: page === 1 ? createProducts(12) : createProducts(5, 12),
      total: 17,
      hasMore: page === 1,
    }));

    renderHome();

    expect(await screen.findByText("17 items")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(12);
    expect(observers).toHaveLength(1);

    act(() => observers[0].trigger());

    expect(await screen.findByText("You've reached the end.")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(17);
    expect(productService.getProducts.mock.calls.map(([query]) => query.page)).toEqual([1, 2]);
  });

  it("reissues the catalog query when search text changes", async () => {
    const calls = [];
    productService.getProducts.mockImplementation(async (query) => {
      calls.push(query);
      const products = query.search
        ? createProducts(1, 0, "Other")
        : createProducts(12);
      return { products, total: products.length, hasMore: false };
    });

    const user = userEvent.setup();
    renderHome();
    await screen.findByText("12 items");
    await user.type(screen.getByRole("textbox", { name: /Search products/ }), "needle");

    await waitFor(() => {
      expect(calls.some((query) => query.search === "needle")).toBe(true);
    });
    expect(await screen.findByText("1 items")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Product 1" })).toBeInTheDocument();
  });
});
