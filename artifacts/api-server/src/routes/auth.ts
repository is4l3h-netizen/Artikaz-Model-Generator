import { Router } from "express";
import bcrypt from "bcryptjs";
import { getOrCreateSettings } from "./settings";

const router = Router();

const BCRYPT_PREFIX = "$2";

async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (stored.startsWith(BCRYPT_PREFIX)) {
    return bcrypt.compare(plain, stored);
  }
  return plain === stored;
}

// POST /api/auth/login
router.post("/auth/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ error: "يرجى إدخال اسم المستخدم وكلمة المرور" });
    return;
  }

  const settings = await getOrCreateSettings();

  if (username !== settings.username) {
    res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    return;
  }

  const valid = await verifyPassword(password, settings.password);
  if (!valid) {
    res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    return;
  }

  req.session.userId = settings.id;
  req.session.username = settings.username;

  res.json({ username: settings.username });
});

// POST /api/auth/logout
router.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("ertikaz.sid");
    res.json({ ok: true });
  });
});

// GET /api/auth/me
router.get("/auth/me", async (req, res) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "غير مصادق" });
    return;
  }
  res.json({ username: req.session.username ?? "admin" });
});

export default router;
