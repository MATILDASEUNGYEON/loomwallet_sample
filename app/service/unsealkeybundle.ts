import crypto from "crypto";

export function unsealKeyBundle(encBlob: string): { pk: string; sec: string } {
  const [ver, saltHex, ivHex, tagHex, dataHex] = encBlob.split(":");
  if (ver !== "v1") throw new Error("Unsupported blob version");

  const master = "d482c3f8e56b1a0d3f2e7c4a1b5d6f8e9a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d";
  if (!master) throw new Error("SECRET_KEY is not set");

  const salt = Buffer.from(saltHex, "hex");
  const key  = crypto.scryptSync(master, salt, 32); // AES-256 key 파생
  const iv   = Buffer.from(ivHex, "hex");
  const tag  = Buffer.from(tagHex, "hex");
  const data = Buffer.from(dataHex, "hex");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");

  console.log(plain);
  return JSON.parse(plain) as { pk: string; sec: string };
}
unsealKeyBundle('v1:3a26d9d2dc6d79e7c228afcaeae0425f:d5e9d377f63d05514e95a46e:6e0fdf44d40efff961dab67d76958102:d77d5e49d3636499868abfc78680ac52a9e05e90e94c2559356a52f9d9c90c37596ddeb286bbfb8543a9106e793d6a028153b8099ccbc166c28b90ab14e601bdc38fcfd331ee6bbba61748812425414478cde00606eca77d92bdff122bd9106117857c0829664014b6d483f6abe5b7a95f715932a0f7951bab6160f138a12cfe0690c201aee18e6a3539cbcbd7e3004c8a7b05e0166d0c3df3cc2461bef1be9827eb9b97365cb8082645bf9f2495b26c192c3439b28f75733b804c7dfc79a49eca4c3bd30255c5d8ecb556486a0aff16d6a105c4cc28bbd08651e864e914b3c07eea4c941cc479682bbbd760214d27994a63a8533a3800eeaabed24f712ff8ed4caf3edd89cb8f2653bacc4526283b6949177678efdd3f80');