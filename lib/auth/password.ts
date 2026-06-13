import bcrypt from "bcryptjs";

// bcrypt with a cost of 12. (The spec allows argon2 or bcrypt; bcryptjs is a
// pure-JS implementation, avoiding native build steps in any environment.)
const ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}
