import { NextResponse } from "next/server"
import { openDb } from "../../db/db"
import { initDb } from "../../db/initdb"
import { sealKeyBundle } from "../../service/security"

/**
 * 사용자 등록 및 데이터베이스 저장을 처리하는 서버 API 핸들러입니다.
 * @param req 클라이언트에서 받은 요청 객체
 * @returns 응답 객체
 */
export async function POST(req: Request) {
  try {
    const { userId, secret, privateKey, certificate } = await req.json()

    if (!userId || !secret || !privateKey) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await initDb()
    const keyBundleEnc = sealKeyBundle(privateKey, secret)
    
    const db = await openDb()

    await db.run(
      `INSERT INTO credentials (user_id, key_bundle_enc, certificate) VALUES (?, ?, ?);`,
      userId,
      keyBundleEnc,
      certificate
    )

    console.log("User data successfully inserted into the database.")

    return NextResponse.json({ message: "User registered and data saved successfully." }, { status: 200 })
  } catch (error) {
    console.error("Error during user registration API:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
