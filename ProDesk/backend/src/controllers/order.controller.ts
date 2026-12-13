import { Request, Response, NextFunction } from "express";
import { createOrder } from "../services/order.service.js";

export const createOrderController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const artistId = res.locals.auth.userId;

    const result = await createOrder(artistId);

    if (!result.success) {
      return res.status(400).json({
        message: result.message,
      });
    }

    return res.status(201).json({
      message: result.message,
      order: result.order,
      payment: result.payment,
    });
  } catch (error) {
    next(error);
  }
};
