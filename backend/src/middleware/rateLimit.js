const windows = new Map();

export default function rateLimit({ windowMs, max, message }) {
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    let entry = windows.get(key);

    if (!entry || now - entry.startedAt >= windowMs) {
      entry = { startedAt: now, count: 0 };
      windows.set(key, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.ceil((windowMs - (now - entry.startedAt)) / 1000);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({ success: false, message });
    }

    if (windows.size > 10000) {
      for (const [address, value] of windows) {
        if (now - value.startedAt >= windowMs) windows.delete(address);
      }
    }

    return next();
  };
}
