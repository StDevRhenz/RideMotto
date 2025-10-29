import { pool } from "../../../config/db";
import { ICreateProductRequest, ICreateProductResponse, IDeleteProductRequest, IDeleteProductResponse } from "../products.interface";

export async function createProductRepository(productData: ICreateProductRequest): Promise<ICreateProductResponse> {
    try {
    const { productname, description, price, availability } = productData;

    const result = await pool.query(
        "INSERT INTO products (productname, description, price, availability) VALUES ($1, $2, $3, $4) RETURNING *",
        [productname, description, price, availability]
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