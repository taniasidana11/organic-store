import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

axios.defaults.baseURL = "http://localhost:8080/api/v1";

const initialState = {
  products: [],            // ✅ empty array (not null)
  loading: false,
  error: false,
  filteredProducts: [],
  searchQuery: "",
  sort: 0,
  priceRange: { min: 0, max: 10000 },
};

// ✅ Fetch all products
export const fetchAllProducts = createAsyncThunk(
  "products/fetchAllProducts",
  async () => {
    let res = await axios.get("/products");
    if (res.data.success) {
      return res.data.allProducts;
    }
    return [];
  }
);

// ✅ Delete product
export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async ({ token, productId }) => {
    try {
      let { data } = await axios.delete(
        `/products/delete/${productId}`,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Delete failed");
    }
  }
);

// ✅ Update product
export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async ({ formData, token, productId }) => {
    try {
      let { data } = await axios.put(
        `/products/update/${productId}`,
        formData,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Update failed");
    }
  }
);

// ✅ Add product
export const addProduct = createAsyncThunk(
  "products/addProduct",
  async ({ formData, token }) => {
    try {
      let { data } = await axios.post(
        `/products/create`,
        formData,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Add failed");
    }
  }
);

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setPriceRange: (state, action) => {
      state.priceRange = action.payload;
    },
    setSort: (state, action) => {
      state.sort = action.payload;
    },

    // ✅ Filtering logic
    filterProducts: (state) => {
      const { searchQuery, priceRange, products, sort } = state;

      let filteredProducts = products.filter((product) => {
        // Search filter
        if (
          searchQuery &&
          !product.name.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }

        // Price filter
        if (product.price < priceRange.min || product.price > priceRange.max) {
          return false;
        }

        return true;
      });

      // Sorting
      if (sort === 1) {
        filteredProducts.sort(
          (a, b) => parseInt(a.price) - parseInt(b.price)
        );
      } else if (sort === -1) {
        filteredProducts.sort(
          (a, b) => parseInt(b.price) - parseInt(a.price)
        );
      }

      state.filteredProducts = filteredProducts;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchAllProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
        state.filteredProducts = action.payload;
      })
      .addCase(fetchAllProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Delete
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = state.products.filter(
          (product) => product._id !== action.payload._id
        );
        state.filteredProducts = state.filteredProducts.filter(
          (product) => product._id !== action.payload._id
        );
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Update
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        let index = state.products.findIndex(
          (product) => product._id === action.payload._id
        );
        if (index !== -1) {
          state.products[index] = action.payload;
          state.filteredProducts[index] = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Add
      .addCase(addProduct.pending, (state) => {
        state.loading = true;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products = [action.payload, ...state.products];
        state.filteredProducts = [action.payload, ...state.filteredProducts]; // ✅ fixed
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default productSlice.reducer;
export const { setPriceRange, setSearchQuery, filterProducts, setSort } =
  productSlice.actions;
