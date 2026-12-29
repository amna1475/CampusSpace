import bcrypt from "bcryptjs";
import { Router } from "express";
import { User } from "../models/User";
import { signAccessToken } from "../services/tokenService";
import { AppError } from "../utils/AppError";
import { toUser } from "../utils/serializers";
import { loginSchema, registerSchema } from "../utils/validation";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ username }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect username or password.");
  }

  res.json({ accessToken: signAccessToken(user), user: toUser(user) });
});

/** Public signup. Always creates a student: staff accounts only come from the seed. */
authRouter.post("/register", async (req, res) => {
  const { username, password } = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await User.create({ username, passwordHash, role: "student" });
    res.status(201).json({ data: toUser(user) });
  } catch (error) {
    // The unique index decides, so simultaneous requests cannot create the same user twice.
    if ((error as { code?: unknown }).code === 11000) {
      throw new AppError(
        409,
        "USERNAME_TAKEN",
        "This username is already taken. Please choose another one.",
      );
    }
    throw error;
  }
});
