import { verifyToken } from '../utils/jwt.js';
import { db } from '../config/database.js';
import { users } from '../models/users.js';
import { eq } from 'drizzle-orm';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Token de acesso necessário' });
    }

    const decoded = verifyToken(token);
    const user = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);

    if (!user.length) {
      return res.status(401).json({ error: 'Token inválido' });
    }

    req.user = user[0];
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
  }
  next();
};

export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      // Sem token, continua sem req.user
      return next();
    }

    const decoded = verifyToken(token);
    const user = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);

    if (user.length) {
      req.user = user[0];
    }

    next();
  } catch (error) {
    // Token inválido, continua sem req.user
    next();
  }
};