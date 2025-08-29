import nacl from "tweetnacl";
import multibase from "multibase";
import { createHash } from "crypto"; // DID 생성을 위해 crypto 모듈의 createHash를 가져옵니다.

export function generateEd25519() {
  const keyPair = nacl.sign.keyPair();
  console.log("1. Ed25519 키 쌍 생성 결과:", keyPair);
  return keyPair;
}

export function toMultibaseBase58btc(bytes: Uint8Array) {
  const res = Buffer.from(multibase.encode("base58btc", Buffer.from(bytes))).toString("utf8");
  console.log("2. Multibase Base58btc 변환 결과:", res);
  return res;
}

export function makeDidFromPubKey(opts: { network: string; channel: string; publicKey: Uint8Array }) {
  const digest = createHash("sha256").update(Buffer.from(opts.publicKey)).digest();
  const fp = toMultibaseBase58btc(digest);
  const suffix = fp.slice(1);
  return `did:fabric:${opts.network}:${opts.channel}:${suffix}`;
}

// // --- 아래는 테스트를 위한 실행 코드입니다. ---
// // This code block is for testing purposes only and will be executed immediately.

// try {
//   console.log("--- DID 생성 테스트 시작 ---");

//   // 1. Ed25519 키 쌍을 생성합니다.
//   const keyPair = generateEd25519();
//   const publicKey = keyPair.publicKey;

//   // 2. DID 생성에 필요한 network와 channel 값을 정의합니다.
//   const network = "fabric-network";
//   const channel = "vdr-channel";

//   // 3. makeDidFromPubKey 함수를 호출하여 DID를 생성합니다.
//   const did = makeDidFromPubKey({ network, channel, publicKey });

//   console.log("\n--- 최종 결과 ---");
//   console.log("생성된 Public Key Multibase 값:", toMultibaseBase58btc(publicKey));
//   console.log("생성된 Fabric DID:", did);

// } catch (error) {
//   console.error("오류 발생:", error);
// }

