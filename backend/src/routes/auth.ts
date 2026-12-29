import bcrypt from "bcryptjs";
import { Router } from "express";
import { User } from "../models/User";
import { signAccessToken } from "../services/tokenService";
import { AppError } from "../utils/AppError";
import { toUser } from "../utils/serializers";
import { loginSchema } from "../utils/validation";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);

  const user = await User.findOne({ username }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect username or password.");
  }

  res.json({ accessToken: signAccessToken(user), user: toUser(user) });
});
