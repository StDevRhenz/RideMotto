// controllers/getProduct.controller.ts
import { Request, Response } from "express";
import { getAllProductsService } from "../services/getProduct.services";
import { ISelectProductResponse } from "../products.interface";

export const getProductController = async (req: Request,res: Response): Promise<Response<ISelectProductResponse>> => {
  console.log("Get all products request received");

  const response = await getAllProductsService();

  if (response.error) {
    return res.status(404).json(response);
  }

  return res.status(200).json(response);
};
