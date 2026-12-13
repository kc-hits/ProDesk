import type { RequestHandler } from "express";
import { createReviewReport } from "../services/review-report.service.js";

export const createReviewReportController: RequestHandler = async (
  req,
  res,
) => {
  try {
    const auth = res.locals.auth;

    const reviewId = String(req.params.reviewId ?? "");
    const { reason, description } = req.body;

    if (!reviewId) {
      res.status(400).json({
        message: "شناسه نظر معتبر نیست.",
      });
      return;
    }

    if (typeof reason !== "string" || !reason.trim()) {
      res.status(400).json({
        message: "لطفاً دلیل گزارش را انتخاب کنید.",
      });
      return;
    }

    if (reason.trim().length > 100) {
      res.status(400).json({
        message: "دلیل گزارش نباید بیشتر از ۱۰۰ کاراکتر باشد.",
      });
      return;
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      res.status(400).json({
        message: "توضیحات نامعتبر است.",
      });
      return;
    }

    if (typeof description === "string" && description.trim().length > 1000) {
      res.status(400).json({
        message: "توضیحات نباید بیشتر از ۱۰۰۰ کاراکتر باشد.",
      });
      return;
    }

    const report = await createReviewReport(
      reviewId,
      auth.userId,
      reason.trim(),
      typeof description === "string" ? description.trim() || null : null,
    );

    if (!report) {
      res.status(409).json({
        message: "این نظر قابل گزارش نیست یا قبلاً گزارش شده است.",
      });
      return;
    }

    res.status(201).json({
      message: "گزارش شما با موفقیت ثبت شد.",
      report,
    });
  } catch (error) {
    console.error("Create review report error:", error);

    res.status(500).json({
      message: "ثبت گزارش با خطا مواجه شد.",
    });
  }
};
