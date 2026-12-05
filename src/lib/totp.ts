import * as OTPAuth from 'otpauth';
import QRCode from 'qrcode';

export interface TotpEnrollmentBundle {
  secretBase32: string;
  otpauthUri: string;
  qrDataUrl: string;
  backupCodes: string[];
  backupCodeHashes: string[];
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input.trim().toUpperCase());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateBackupCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return `${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`;
}

export async function createTotpEnrollment(
  accountEmail: string
): Promise<TotpEnrollmentBundle> {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: 'GPH Executive Dossier',
    label: accountEmail,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  });

  const otpauthUri = totp.toString();
  const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
    width: 200,
    margin: 2,
    color: { dark: '#0f172a', light: '#ffffff' },
  });

  const backupCodes = Array.from({ length: 6 }, () => generateBackupCode());
  const backupCodeHashes = await Promise.all(backupCodes.map((c) => sha256Hex(c)));

  return {
    secretBase32: secret.base32,
    otpauthUri,
    qrDataUrl,
    backupCodes,
    backupCodeHashes,
  };
}

export function verifyTotpToken(secretBase32: string, rawToken: string): boolean {
  const clean = rawToken.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(clean)) return false;
  try {
    const totp = new OTPAuth.TOTP({
      issuer: 'GPH Executive Dossier',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secretBase32),
    });
    const delta = totp.validate({ token: clean, window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}

export function getCurrentTotpPreview(secretBase32: string): {
  code: string;
  secondsRemaining: number;
} {
  try {
    const totp = new OTPAuth.TOTP({
      issuer: 'GPH Executive Dossier',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secretBase32),
    });
    const epochSec = Math.floor(Date.now() / 1000);
    return {
      code: totp.generate(),
      secondsRemaining: 30 - (epochSec % 30),
    };
  } catch {
    return { code: '------', secondsRemaining: 0 };
  }
}

export async function matchBackupCode(
  inputCode: string,
  hashes: string[]
): Promise<{ matched: boolean; remainingHashes: string[] }> {
  const candidate = await sha256Hex(inputCode);
  const idx = hashes.indexOf(candidate);
  if (idx === -1) return { matched: false, remainingHashes: hashes };
  const remainingHashes = [...hashes.slice(0, idx), ...hashes.slice(idx + 1)];
  return { matched: true, remainingHashes };
}
