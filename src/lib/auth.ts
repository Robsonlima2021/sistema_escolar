import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const SECRET_KEY = process.env.JWT_SECRET || 'fallback-secret-key-for-dev';

export const criptografarSenha = async (senha: string) => {
  return await bcrypt.hash(senha, 10);
};

export const compararSenha = async (senha: string, hash: string) => {
  return await bcrypt.compare(senha, hash);
};

export const gerarToken = (payload: object) => {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '1d' });
};

export const verificarToken = (token: string) => {
  try {
    return jwt.verify(token, SECRET_KEY);
  } catch (error) {
    return null;
  }
};
