// lib/initdb.ts
import { openDb } from "./db";

/**
 * credentials 테이블 생성
 * 컬럼:
 * - id: PK
 * - user_id: 사용자 ID
 * - key_bundle_enc: PRIVATE+SECRET 암호문(AES-GCM 결과 문자열)
 * - certificate: 인증서 내용(PEM 등)
 * - cert_issuedAt: 인증서 발급일 (기본값 CURRENT_TIMESTAMP)
 */
export async function initDb() {
  const db = await openDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS credentials (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id         VARCHAR NOT NULL,
      key_bundle_enc  TEXT    NOT NULL,
      certificate     TEXT,
      cert_issuedAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_credentials_user ON credentials(user_id);
  `);
  
}
