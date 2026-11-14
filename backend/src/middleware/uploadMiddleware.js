import multer from "multer";
import ApiError from "../utils/apiError.js";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const documentTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);
const videoTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);

const hasValidSignature = (buffer, mimeType) => {
  if (mimeType === "image/jpeg") return buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (mimeType === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimeType === "image/webp") return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  if (mimeType === "application/pdf") return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  if (mimeType === "video/mp4" || mimeType === "video/quicktime") return buffer.toString("ascii", 4, 8) === "ftyp";
  if (mimeType === "video/webm") return buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  return true;
};

const policies = {
  image: { types: imageTypes, maxBytes: 5 * 1024 * 1024 },
  document: { types: documentTypes, maxBytes: 10 * 1024 * 1024 },
  video: { types: videoTypes, maxBytes: 500 * 1024 * 1024 },
  resource: {
    types: new Set([...imageTypes, ...documentTypes]),
    maxBytes: 10 * 1024 * 1024,
  },
};

function createUploader(policyName) {
  const policy = policies[policyName];
  const parser = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: policy.maxBytes, files: 1 },
    fileFilter(req, file, callback) {
      if (!policy.types.has(file.mimetype)) {
        callback(new ApiError(415, "Unsupported file type"));
        return;
      }
      callback(null, true);
    },
  });

  return {
    single(field) {
      const middleware = parser.single(field);
      return (req, res, next) => middleware(req, res, (error) => {
        if (error) return next(error);
        if (req.file && !hasValidSignature(req.file.buffer, req.file.mimetype)) {
          return next(new ApiError(415, "File content does not match its type"));
        }
        return next();
      });
    },
  };
}

const uploadCloudinary = {
  image: createUploader("image"),
  document: createUploader("document"),
  video: createUploader("video"),
  resource: createUploader("resource"),
};

export default uploadCloudinary;
