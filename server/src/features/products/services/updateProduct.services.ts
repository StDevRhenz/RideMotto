
import { IUpdateProductRequest, IUpdateProductResponse } from "../products.interface";
import { isValidDiscount, isValidPrice } from "../utils/validation.util";
import { updateProductRepository } from "../repository/product.repository";
// import { getProductId } from "../repository/product.repository";
import { findUserById } from "../../auth/repository/user.repository";

export const updateProductServices = async (product_id: number, product: IUpdateProductRequest): Promise<IUpdateProductResponse> => {
    console.log("User:", product.user_id);
    console.log("Update Product Services Invoked :", product);

  try {

    // const user = await findUserById(product.user_id);

    // if (!user) {
    //   return { message: "User not found", error: "Authorization error" };
    // }

    // if (!user.role || (user.role !== "admin" && user.role !== "staff")) {
    //   return { message: "User not authorized", error: "Authorization error" };
    // }



    if (!product_id || isNaN(product_id)) {
      return { message: "Invalid product ID", error: "Validation error" };
    }

    if (product.price !== undefined) {
      const valid = isValidPrice(product.price);
      if (!valid) {
        return { message: "Invalid price", error: "Validation error" };
      }
    }

    if (!isValidDiscount(product.discount_type, product.discount_value)) {
      return { message: "Invalid discount", error: "Validation error" };
    }

    const updatedBy = product.user_id;

    const updatedProduct = await updateProductRepository(product_id, { ...product, updated_by: updatedBy });

    if (updatedProduct.error) {
      return { message: "Product update failed", error: "Database error" };
    }

    
    return { 
        
        message: "Product updated successfully",
        product: updatedProduct.product,
    };


  } catch (error) {
    return { message: "Product update failed", error: "Database error" };
  }
};


  
