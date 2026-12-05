import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../config/database.js";

type UserRole = "artist" | "producer" | "admin";

interface AuthPayload {
  userId: string;
  role: UserRole;
}

export const authenticate: RequestHandler = async (req, res, next) => {
  try {
    // 1. Get token
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({
        message: "لطفاً ابتدا وارد حساب کاربری شوید.",
      });
      return;
    }

    const token = authHeader.split(" ")[1];

    // 2. Check JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    // 3. Verify token
    const decoded = jwt.verify(token, jwtSecret);

    if (typeof decoded === "string" || typeof decoded.userId !== "string") {
      res.status(401).json({
        message: "توکن نامعتبر است.",
      });
      return;
    }

    const authPayload = decoded as AuthPayload;

    // 4. Get current user status from database
    const result = await pool.query(
      `SELECT id, full_name, email, role, status, created_at
   FROM users
   WHERE id = $1`,
      [authPayload.userId],
    );

    if (result.rows.length === 0) {
      res.status(401).json({
        message: "حساب کاربری پیدا نشد.",
      });
      return;
    }

    const user = result.rows[0];

    // 5. Check account status
    if (user.status !== "active") {
      res.status(403).json({
        message: "حساب کاربری شما غیرفعال است.",
      });
      return;
    }

    // 6. Save current user information
    res.locals.auth = {
      userId: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.created_at,
    };

    next();
  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.JsonWebTokenError
    ) {
      res.status(401).json({
        message: "توکن نامعتبر یا منقضی شده است.",
      });
      return;
    }

    console.error("Authentication error:", error);

    res.status(500).json({
      message: "خطای داخلی سرور.",
    });
  }
};

export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    const user = res.locals.auth as AuthPayload | undefined;

    if (!user) {
      res.status(401).json({
        message: "ابتدا وارد حساب کاربری شوید.",
      });
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      res.status(403).json({
        message: "شما اجازه دسترسی به این بخش را ندارید.",
      });
      return;
    }

    next();
  };
};
