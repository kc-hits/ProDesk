
import { Request, Response, NextFunction } from "express";
import { completePayment,failPayment} from "../services/payment.service.js";

export const completePaymentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const artistId = res.locals.auth.userId;
    const paymentId = req.params.paymentId;

    if (typeof paymentId !== "string") {
      return res.status(400).json({
        message: "Invalid payment ID.",
      });
    }

    const result = await completePayment(paymentId, artistId);

    if (!result.success) {
      return res.status(400).json({
        message: result.message,
      });
    }

    return res.status(200).json({
      message: result.message,
      payment: result.payment,
    });
  } catch (error) {
    next(error);
  }
};
export const failPaymentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const artistId = res.locals.auth.userId;
    const paymentId = req.params.paymentId;

    if (typeof paymentId !== "string") {
      return res.status(400).json({
        message: "Invalid payment ID.",
      });
    }

    const result = await failPayment(paymentId, artistId);

    if (!result.success) {
      return res.status(400).json({
        message: result.message,
      });
    }

    return res.status(200).json({
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};