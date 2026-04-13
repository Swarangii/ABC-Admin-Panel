import CryptoJS from "crypto-js";

const SECRET = import.meta.env.VITE_CRYPTO_SECRET;
const SALT = import.meta.env.VITE_CRYPTO_SALT;

const getKey = () => {
  return CryptoJS.PBKDF2(SECRET, SALT, {
    keySize: 256 / 32,
    iterations: 100000,
  });
};

export const encryptPayload = (data) => {
  const key = getKey();
  const iv = CryptoJS.lib.WordArray.random(16);

  const encrypted = CryptoJS.AES.encrypt(
    JSON.stringify(data),
    key,
    {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  return {
    iv: iv.toString(CryptoJS.enc.Hex),
    ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Hex),
  };
};

export const decryptData = ({ iv, ciphertext }) => {
  const key = getKey();

  const decrypted = CryptoJS.AES.decrypt(
    {
      ciphertext: CryptoJS.enc.Hex.parse(ciphertext),
    },
    key,
    {
      iv: CryptoJS.enc.Hex.parse(iv),
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
};