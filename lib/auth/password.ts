import bcryptjs from 'bcryptjs';

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  try {
    const salt = await bcryptjs.genSalt(SALT_ROUNDS);
    return await bcryptjs.hash(password, salt);
  } catch (error) {
    console.error('[v0] Error hashing password:', error);
    throw error;
  }
}

export async function comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
  try {
    return await bcryptjs.compare(password, hashedPassword);
  } catch (error) {
    console.error('[v0] Error comparing passwords:', error);
    return false;
  }
}
