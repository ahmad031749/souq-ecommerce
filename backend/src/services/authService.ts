import bcrypt from "bcrypt";
import axios from "axios";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { userRepository, User } from "../repositories/UserRepository";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env";

const googleClient = new OAuth2Client(env.googleClientId);

const issueTokens = async (user: User) => {
  const payload = { userId: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await userRepository.saveRefreshToken(user.id, refreshToken, expiresAt);
  return { accessToken, refreshToken };
};

const publicUser = (u: User) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export const authService = {
  async register(name: string, email: string, password: string) {
    if (await userRepository.findByEmail(email)) throw new ApiError(409, "Email already registered");
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.create({ name, email, passwordHash });
    return { user: publicUser(user), ...(await issueTokens(user)) };
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user?.password_hash || !(await bcrypt.compare(password, user.password_hash)))
      throw new ApiError(401, "Invalid email or password");
    return { user: publicUser(user), ...(await issueTokens(user)) };
  },

  async refresh(token: string) {
    const stored = await userRepository.findRefreshToken(token);
    if (!stored) throw new ApiError(401, "Invalid refresh token");
    const payload = verifyRefreshToken(token);
    const user = await userRepository.findById(payload.userId);
    if (!user) throw new ApiError(401, "User not found");
    await userRepository.revokeRefreshToken(token); // rotation
    return { user: publicUser(user), ...(await issueTokens(user)) };
  },

  async logout(token: string) {
    await userRepository.revokeRefreshToken(token);
  },

  /** Social login: find-or-create user from a verified provider identity. */
  async socialLogin(provider: "google" | "facebook" | "apple", name: string, email: string, providerId: string) {
    let user = await userRepository.findByEmail(email);
    if (!user) user = await userRepository.create({ name, email, provider, providerId });
    return { user: publicUser(user), ...(await issueTokens(user)) };
  },

  async googleLogin(idToken: string) {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: env.googleClientId });
    const p = ticket.getPayload();
    if (!p?.email) throw new ApiError(401, "Google token invalid");
    return this.socialLogin("google", p.name ?? "Google User", p.email, p.sub);
  },

  async facebookLogin(accessToken: string) {
    const { data } = await axios.get(
      `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`
    );
    if (!data?.email) throw new ApiError(401, "Facebook token invalid");
    return this.socialLogin("facebook", data.name, data.email, data.id);
  },

  async appleLogin(identityToken: string) {
    // Apple identity tokens are JWTs; in production verify signature against Apple JWKS.
    const decoded = jwt.decode(identityToken) as { email?: string; sub?: string } | null;
    if (!decoded?.email || !decoded.sub) throw new ApiError(401, "Apple token invalid");
    return this.socialLogin("apple", "Apple User", decoded.email, decoded.sub);
  }
};
