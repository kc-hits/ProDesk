import { RequestHandler } from "express";
import {
  getUserProfile,
  updateUserProfile,
  checkEmailExists,
} from "../services/profile.service.js";
import { changeUserPassword } from "../services/auth.service.js";
export const getProfile: RequestHandler = async (_req, res) => {
  try {
    const auth = res.locals.auth;

    const profile = await getUserProfile(auth.userId, auth.role);

    if (!profile) {
      res.status(404).json({
        message: "پروفایل کاربری پیدا نشد.",
      });
      return;
    }

    res.status(200).json({
      message: "اطلاعات پروفایل با موفقیت دریافت شد.",
      profile,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      message: "خطا در دریافت اطلاعات پروفایل.",
    });
  }
};

export const updateProfile: RequestHandler = async (req, res) => {
  try {
    const auth = res.locals.auth;
    const body = req.body;

    // Validate request body
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      res.status(400).json({
        message: "اطلاعات ارسالی معتبر نیست.",
      });
      return;
    }

    const allowedFields = [
      "full_name",
      "email",
      "artist_name",
      "producer_name",
      "bio",
      "social_links",
    ];

    const receivedFields = Object.keys(body);

    if (receivedFields.length === 0) {
      res.status(400).json({
        message: "حداقل یک فیلد برای ویرایش ارسال کنید.",
      });
      return;
    }

    // Reject unauthorized fields
    const hasInvalidField = receivedFields.some(
      (field) => !allowedFields.includes(field),
    );

    if (hasInvalidField) {
      res.status(400).json({
        message: "شامل فیلد غیرمجاز است.",
      });
      return;
    }

    // Role-specific validation
    if (auth.role === "artist" && receivedFields.includes("producer_name")) {
      res.status(400).json({
        message: "فیلد ارسالی برای نقش هنرمند مجاز نیست.",
      });
      return;
    }

    if (auth.role === "producer" && receivedFields.includes("artist_name")) {
      res.status(400).json({
        message: "فیلد ارسالی برای نقش پرودیوسر مجاز نیست.",
      });
      return;
    }

    if (
      auth.role === "admin" &&
      receivedFields.some((field) =>
        ["artist_name", "producer_name", "bio", "social_links"].includes(field),
      )
    ) {
      res.status(400).json({
        message: "ادمین فقط می‌تواند اطلاعات عمومی حساب خود را ویرایش کند.",
      });
      return;
    }

    // Validate full name
    if (
      body.full_name !== undefined &&
      (typeof body.full_name !== "string" || !body.full_name.trim())
    ) {
      res.status(400).json({
        message: "نام و نام خانوادگی معتبر نیست.",
      });
      return;
    }

    // Validate email
    if (
      body.email !== undefined &&
      (typeof body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()))
    ) {
      res.status(400).json({
        message: "آدرس ایمیل معتبر نیست.",
      });
      return;
    }

    // Validate social links
    if (
      body.social_links !== undefined &&
      (body.social_links === null ||
        typeof body.social_links !== "object" ||
        Array.isArray(body.social_links))
    ) {
      res.status(400).json({
        message: "اطلاعات شبکه‌های اجتماعی معتبر نیست.",
      });
      return;
    }

    // Validate artist name
    if (
      body.artist_name !== undefined &&
      body.artist_name !== null &&
      (typeof body.artist_name !== "string" ||
        body.artist_name.trim().length < 2 ||
        body.artist_name.trim().length > 60)
    ) {
      res.status(400).json({
        message: "نام هنری باید بین ۲ تا ۶۰ کاراکتر باشد.",
      });
      return;
    }

    // Validate producer name
    if (
      body.producer_name !== undefined &&
      body.producer_name !== null &&
      (typeof body.producer_name !== "string" ||
        body.producer_name.trim().length < 2 ||
        body.producer_name.trim().length > 60)
    ) {
      res.status(400).json({
        message: "نام پرودیوسری باید بین ۲ تا ۶۰ کاراکتر باشد.",
      });
      return;
    }

    // Validate bio
    if (
      body.bio !== undefined &&
      body.bio !== null &&
      (typeof body.bio !== "string" || body.bio.trim().length > 500)
    ) {
      res.status(400).json({
        message: "بیوگرافی نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد.",
      });
      return;
    }

    // Check duplicate email
    if (body.email !== undefined) {
      const currentProfile = await getUserProfile(auth.userId, auth.role);

      if (
        currentProfile &&
        currentProfile.email.toLowerCase() !== body.email.trim().toLowerCase()
      ) {
        const emailExists = await checkEmailExists(
          body.email.trim().toLowerCase(),
          auth.userId,
        );

        if (emailExists) {
          res.status(409).json({
            message: "این ایمیل قبلاً توسط کاربر دیگری ثبت شده است.",
          });
          return;
        }
      }
    }
    // Update profile
    const updatedProfile = await updateUserProfile(auth.userId, auth.role, {
      ...body,
      full_name:
        body.full_name !== undefined ? body.full_name.trim() : undefined,
      email:
        body.email !== undefined ? body.email.trim().toLowerCase() : undefined,
    });

    if (!updatedProfile) {
      res.status(404).json({
        message: "پروفایل کاربری پیدا نشد.",
      });
      return;
    }

    res.status(200).json({
      message: "پروفایل با موفقیت ویرایش شد.",
      profile: updatedProfile,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      message: "خطا در ویرایش پروفایل.",
    });
  }
};
export const changePassword: RequestHandler = async (req, res) => {
  try {
    const auth = res.locals.auth;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validate required fields
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      res.status(400).json({
        message: "تمام فیلدهای رمز عبور الزامی هستند.",
      });
      return;
    }

    // Validate new password length
    if (newPassword.length < 8) {
      res.status(400).json({
        message: "رمز عبور جدید باید حداقل ۸ کاراکتر باشد.",
      });
      return;
    }

    // Check password confirmation
    if (newPassword !== confirmPassword) {
      res.status(400).json({
        message: "رمز عبور جدید و تکرار آن یکسان نیستند.",
      });
      return;
    }

    await changeUserPassword(
      auth.userId,
      currentPassword,
      newPassword,
    );

    res.status(200).json({
      message: "رمز عبور با موفقیت تغییر کرد.",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INVALID_CURRENT_PASSWORD") {
        res.status(400).json({
          message: "رمز عبور فعلی اشتباه است.",
        });
        return;
      }

      if (error.message === "SAME_PASSWORD") {
        res.status(400).json({
          message: "رمز عبور جدید باید با رمز فعلی متفاوت باشد.",
        });
        return;
      }

      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          message: "کاربر پیدا نشد.",
        });
        return;
      }
    }

    console.error("Change password error:", error);

    res.status(500).json({
      message: "خطا در تغییر رمز عبور.",
    });
  }
};

