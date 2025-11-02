import { deleteProductRepository } from "../repository/product.repository";


export const deleteProductServices = async ({ product_id }: { product_id: number }) => {
    console.log("Delete Product Service Invoked with product_id:", product_id);

    try {
        if (!product_id) {
            return {
                message: "Product ID is required",
                error: "Validation error"
            };
        }

        if (isNaN(product_id)) {
            return {
                message: "Product ID must be a number",
                error: "Validation error"
            };
        }

        const result = await deleteProductRepository({ product_id });
        return result;


    } catch (error) {
        return {
            message: "Product deletion failed",
            error: "Database error"
        };
    }
}
