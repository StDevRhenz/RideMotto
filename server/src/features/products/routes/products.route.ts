import { Router } from "express";
import { createProductController } from "../controllers/createProduct.controller";
import { deleteProductController } from "../controllers/deleteProduct.controller";
import { updateProductController } from "../controllers/updateProduct.controller";
import { selectProductController } from "../controllers/selectProduct.controller";

const router = Router();
    
//Public routes

//createProduct
router.post("/createProduct", createProductController);

//deleteProduct
router.delete("/deleteProduct/:id", deleteProductController);

//updateProduct
router.put("/updateProduct/:id", updateProductController);

//selectProduct
router.get("/selectProduct", selectProductController);

export default router;