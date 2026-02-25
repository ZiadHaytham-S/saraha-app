import { NODE_ENV } from "../../../../config/config.service.js";

export async function golbalErrorHandling(error, req, res, next) {
  const status = error.cause?.status ?? 500;
  return res.status(status).json({
    error_message:
      status == 500 && NODE_ENV == "production"
        ? "something went worng"
        : (error.message ?? `something went worng`),
    stack: NODE_ENV == "development" ? error.stack : undefined,
  });
}

export async function ErrorExclution({
  message = "Fail",
  status = 400,
  extra,
}) {
  throw new Error(message, { cause: { status, extra } });
}
