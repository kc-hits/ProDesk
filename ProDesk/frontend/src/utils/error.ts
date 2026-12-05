
import axios from "axios";

export const getErrorMessage = (
  error: unknown,
  fallbackMessage = "خطای غیرمنتظره‌ای رخ داد."
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "خطا در ارتباط با سرور."
    );
  }

  if (error instanceof Error) {
    return error.message || fallbackMessage;
  }

  return fallbackMessage;
};
