import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [, token] = header.split(" ");

  if (!token) {
    return res.status(401).json({ ok: false, error: "Missing token" });
  }

  try {
    const secret = process.env.JWT_SECRET;
    const payload = jwt.verify(token, secret);
    req.user = {
      id: payload.userId,
      email: payload.email,
    };
    return next();
  } catch (_err) {
    return res.status(401).json({ ok: false, error: "Invalid token" });
  }
}

