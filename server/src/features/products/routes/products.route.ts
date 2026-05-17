import { Router } from "express";
import { createProductController } from "../controllers/createProduct.controller";
import { deleteProductController } from "../controllers/deleteProduct.controller";
import { updateProductController } from "../controllers/updateProduct.controller";
import { getProductController } from "../controllers/getProduct.controller";
import { upload } from "../utils/fileUpload";

const router = Router();
    
//Public routes

//createProduct
router.post("/createProduct", upload.single("image"), createProductController);

//deleteProduct
router.delete("/deleteProduct/:id", deleteProductController);

//updateProduct
//router.put("/updateProduct/:id", updateProductController); switched to patch method
router.patch("/updateProduct", upload.single("image"), updateProductController);
//getAllProduct
router.get("/getAllProduct", getProductController);

export default router;