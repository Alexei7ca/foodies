import crypto from 'node:crypto';
import { IdGenerator } from '../../application/ports/id-generator.interface';

const HEX_ID_BYTE_LENGTH = 12;

export class HexIdGenerator implements IdGenerator {
  generate(): string {
    return crypto.randomBytes(HEX_ID_BYTE_LENGTH).toString('hex');
  }
}
