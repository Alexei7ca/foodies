import bcrypt from 'bcryptjs';
import { PasswordHasher } from '../../application/ports/password-hasher.interface';

const DEFAULT_SALT_ROUNDS = 10;

export class BcryptPasswordHasher implements PasswordHasher {
  constructor(private readonly saltRounds = DEFAULT_SALT_ROUNDS) {}

  async hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plainText, hash);
  }
}
