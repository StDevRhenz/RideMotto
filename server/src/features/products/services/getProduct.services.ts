// services/getProduct.services.ts
import { IProduct, ISelectProductResponse } from "../products.interface";
import { getAllProducts } from "../repository/product.repository";

export const getAllProductsService = async (): Promise<ISelectProductResponse> => {
  try {
    const products = await getAllProducts();

    if (!products || products.length === 0) {
      return {
        message: "No available products",
        // error: "No available products",
      };
    }

    return {
      message: "Products retrieved successfully",
      products,
    };
    
  } catch (error) {
    console.error("Error fetching products:", error);
    return {
      message: "Failed to fetch products",
      error: "Database error",
    };
  }
};
