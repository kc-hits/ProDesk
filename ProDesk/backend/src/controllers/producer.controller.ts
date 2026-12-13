
import type { Request, Response } from "express";
import { getAllActiveProducers } from "../services/producer.service.js";

export const getAllActiveProducersController = async (
  _req: Request,
  res: Response,
) => {
  try {
    const producers = await getAllActiveProducers();

    return res.status(200).json({
      success: true,
      producers,
    });
  } catch (error) {
    console.error("Get all producers error:", error);

    return res.status(500).json({
      success: false,
      message: "خطا در دریافت تهیه‌کنندگان.",
    });
  }
};
