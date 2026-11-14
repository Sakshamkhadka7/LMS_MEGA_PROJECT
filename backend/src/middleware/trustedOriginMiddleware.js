import ApiError from "../utils/apiError.js";
import portalOrigins from "../config/portalOrigins.js";

const trustedOriginMiddleware = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  if (origin && !portalOrigins.all.includes(origin)) {
    return next(new ApiError(403, "Request origin is not allowed"));
  }

  return next();
};

export default trustedOriginMiddleware;
