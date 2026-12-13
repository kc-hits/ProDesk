
import type { Request, Response } from "express";
import { getProducerDashboard } from "../services/producer-dashboard.service.js";

export const getProducerDashboardController = async (
  _req: Request,
  res: Response,
) => {
  try {
    const producerId = res.locals.auth.userId;

    const dashboard = await getProducerDashboard(producerId);

    return res.status(200).json({
      success: true,
      dashboard,
    });
  } catch (error) {
    console.error("Get producer dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "خطا در دریافت اطلاعات داشبورد تولیدکننده.",
    });
  }
};
