import dotenv from "dotenv";
import { SignJWT, decodeJwt, jwtVerify } from "jose";

dotenv.config();

const secret = process.env.JWT_SECRET;

// SIGN TOKEN
const sign = async (id) => {
  return await new SignJWT({ id })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(secret));
};

// VERIFY TOKEN
const verify = async (token) => {
  try {
    if (!token) throw new Error("verify : Missing token");

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    return payload;
  } catch {
    return false;
  }
};

// DECODE TOKEN (sem verificar assinatura)
const decode = async (token) => {
  try {
    if (!token) throw new Error("decode : Missing token");

    const payload = decodeJwt(token);
    return payload;
  } catch {
    return false;
  }
};

export { sign, verify, decode };
