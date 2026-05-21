import { pool } from "../../../config/db";
import { ICreateProductRequest, ICreateProductResponse, IDeleteProductRequest, IDeleteProductResponse, IProduct, IUpdateProductRequest, IUpdateProductResponse } from "../products.interface";
// import { findUserById } from "../../auth/repository/user.repository"; for future use only


// export async function getProductId(product_id: number): Promise<IProduct> {
//     console.log("Retrieving product from DB with ID:", product_id);

//     try {
//         const result = await pool.query(
//             "SELECT * FROM products WHERE product_id = $1",
//             [product_id]
//         );
//         const product = result.rows[0];
//         return {
//             product
//         };
//     } catch (error) {
//         return {
//             message: "Product retrieval failed",
//             error: "Database error"
//         };
//     }



export async function createProductRepository(productData: ICreateProductRequest): Promise<ICreateProductResponse> {
    try {
    const { productname, description, price, availability, category, image_url, quantity, discount_type, discount_value } = productData;

    const result = await pool.query(
        `INSERT INTO products (
          productname,
          description,
          price,
          availability,
          category,
          image_url,
          quantity,
          discount_type,
          discount_value
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8, 'none'), COALESCE($9, 0)) RETURNING *`,
        [productname, description, price, availability, category, image_url, quantity, discount_type, discount_value]
    );
    const newProduct = result.rows[0];

    return {
        message: "Product created successfully",
        product: newProduct,
    };
} catch (error) {
    return {
        message: "Product creation failed",
        error: "Database error"
    };
}
}

export async function deleteProductRepository(productData:IDeleteProductRequest): Promise<IDeleteProductResponse>{

    console.log("Deleting product from DB:", productData);

    try {
        const { product_id } = productData

        const result = await pool.query(
            `DELETE FROM products WHERE product_id = $1 RETURNING*`,
            [product_id]
        );
        const deletedProduct = result.rows[0];

        return{
            message: "Product deletion successfully",
            product: deletedProduct
            
        }
        
    } catch (error) {
        return{
        message: "Product deletion failed",
        error: "Database error"
        }
    }
}

export const updateProductRepository = async (product_id: number, updates: IUpdateProductRequest): Promise<IUpdateProductResponse> => {
  try {
    const newName = updates.productname ?? undefined;
    const newDescription = updates.description ?? undefined;
    const newPrice = updates.price ?? undefined;
    const newAvailability = updates.availability ?? undefined;
    const newCategory = updates.category ?? undefined;
    const newImageUrl = updates.image_url ?? undefined;
    const updatedBy = updates.updated_by ?? undefined;
    const quantity = updates.quantity ?? undefined;
    const discountType = updates.discount_type ?? undefined;
    const discountValue = updates.discount_value ?? undefined;

    const result = await pool.query(
      `UPDATE products
       SET productname = COALESCE($1, productname),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           availability = COALESCE($4, availability),
           category = COALESCE($5, category),
           image_url = COALESCE($6, image_url),
           updated_by = COALESCE($7, updated_by),
           quantity = COALESCE($8, quantity),
           discount_type = COALESCE($9, discount_type),
           discount_value = COALESCE($10, discount_value)
       WHERE product_id = $11
       RETURNING *`,
      [newName, newDescription, newPrice, newAvailability, newCategory, newImageUrl, updatedBy, quantity, discountType, discountValue, product_id]
    );
    
    return {
      message: "Product updated successfully",
      product: result.rows[0],
    };
  } catch (error) {
    console.error("Error updating product:", error);
    return { message: "Product update failed", error: "Database error" };
  }
};

//for getting all products
export async function getAllProducts(): Promise<IProduct[]> {
  const result = await pool.query("SELECT * FROM products");
  return result.rows;
}

//For future porposes only
//for category filter
export async function getProductsByCategory(category: string): Promise<IProduct[]> {
    const result = await pool.query(
        "SELECT * FROM products WHERE category = $1",
        [category]
    );
    return result.rows;
}

export async function getAvailableProducts(): Promise<IProduct[]> {
    const result = await pool.query(
        "SELECT * FROM products WHERE availability = true"
    );
    return result.rows;
}

export async function getProductbyName(productname: string): Promise<IProduct[]> {
    const result = await pool.query(
        "SELECT * FROM products WHERE productname ILIKE $1",
        [`%${productname}%`]
    );
    return result.rows;
}

