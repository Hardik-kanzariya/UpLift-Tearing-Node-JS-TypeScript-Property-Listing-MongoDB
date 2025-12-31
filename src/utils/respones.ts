// utils/responseUtils.ts
import type { Response } from "express";
import { STATUS, MESSAGES } from "../config/index.js";
import { CustomError, ExternalCustomError } from "./handler.js";

/**
 * Standard API response
 */
export const responseUtil = (
  res: Response,
  status: number,
  message: string,
  data?: any
) => {
  try {
    return res.status(status).json({
      success: status < 400,
      status,
      message,
      data: data || {},
    });
  } catch (error) {
    console.error(error);
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      status: STATUS.INTERNAL_SERVER_ERROR,
      message: MESSAGES.SERVER_ERROR,
      data: {},
    });
  }
};

/**
 * Standard error response
 */
export const errorResponseUtil = (
  res: Response,
  error: unknown,
  data?: any
) => {
  try {
    const status =
      error instanceof CustomError
        ? error.statusCode
        : STATUS.INTERNAL_SERVER_ERROR;
    const message =
      error instanceof CustomError
        ? error.message
        : MESSAGES.SERVER_ERROR;
    const responseData = error instanceof CustomError ? error.data : data;

    console.error("Error response:", error);
    return res.status(status).json({
      success: false,
      status,
      message,
      data: responseData || {},
    });
  } catch (err) {
    console.error(err);
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      status: STATUS.INTERNAL_SERVER_ERROR,
      message: MESSAGES.SERVER_ERROR,
      data: {},
    });
  }
};