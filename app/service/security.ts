// service/security.ts
import crypto from "crypto";

/**
 * privateKey + secret 을 JSON({ pk, sec })으로 묶어
 * AES-256-GCM으로 암호화한 문자열을 반환합니다.
 *
 * 반환 포맷: v1:<saltHex>:<ivHex>:<tagHex>:<cipherHex>
 *  - salt: 키 파생(scrypt)용 16바이트(레코드별 랜덤)
 *  - iv:   GCM 권장 12바이트(레코드별 랜덤)
 *  - tag:  GCM 인증 태그(무결성 보장)
 */
export function sealKeyBundle(privateKey: string, secret: string): string {
  const master = process.env.SECRET_KEY;
  if (!master) {
    throw new Error("SECRET_KEY is not set in environment");
  }


  const payload = JSON.stringify({ pk: privateKey, sec: secret });

  const salt = crypto.randomBytes(16);             
  const key  = crypto.scryptSync(master, salt, 32);
  const iv   = crypto.randomBytes(12);             

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    "v1",
    salt.toString("hex"),
    iv.toString("hex"),
    tag.toString("hex"),
    ciphertext.toString("hex"),
  ].join(":");
}