import { signAccessToken, verifyAccessToken } from "../utils/jwt";

describe("JWT utils", () => {
  it("signs and verifies an access token", () => {
    const token = signAccessToken({ userId: 1, role: "admin" });
    const payload = verifyAccessToken(token);
    expect(payload.userId).toBe(1);
    expect(payload.role).toBe("admin");
  });

  it("rejects a tampered token", () => {
    const token = signAccessToken({ userId: 1, role: "user" }) + "x";
    expect(() => verifyAccessToken(token)).toThrow();
  });
});
