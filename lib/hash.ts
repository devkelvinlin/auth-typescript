import crypto from "node:crypto";

export async function hashUserPassword(password: string) {
  const salt = crypto.randomBytes(32).toString("hex");
  const derivedKey = await new Promise<Buffer>((resolve, reject) =>
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    })
  );
  return derivedKey.toString("hex") + ":" + salt;
}

export async function verifyPassword(
  storedPassword: string,
  suppliedPassword: string
) {
  const [hashedPassword, salt] = storedPassword.split(":");
  const hashedPasswordBuf = Buffer.from(hashedPassword, "hex");

  const suppliedPasswordBuf = await new Promise<Buffer>((resolve, reject) =>
    crypto.scrypt(suppliedPassword, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    })
  );

  return crypto.timingSafeEqual(hashedPasswordBuf, suppliedPasswordBuf);
}
