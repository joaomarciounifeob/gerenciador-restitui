import bcrypt from 'bcryptjs';
import { db } from '../config/database.js';
import { users } from '../models/users.js';
import { generateToken } from '../utils/jwt.js';
import { eq } from 'drizzle-orm';
import { validationResult } from 'express-validator';

export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, role } = req.body;

    // Verificar se o usuário já existe
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Usuário já existe com este email' });
    }

    // Determinar o role do novo usuário
    let userRole = 'user'; // Padrão

    // Apenas admins autenticados podem criar outros admins
    if (role === 'admin') {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Apenas administradores podem criar outros administradores' });
      }
      userRole = 'admin';
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 12);

    // Criar usuário
    const newUser = await db.insert(users).values({
      email,
      password: hashedPassword,
      name,
      role: userRole
    }).returning({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt
    });

    // Gerar token
    const token = generateToken({ id: newUser[0].id, role: newUser[0].role });

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      user: newUser[0],
      token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Buscar usuário
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user.length) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, user[0].password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Gerar token
    const token = generateToken({ id: user[0].id, role: user[0].role });

    res.json({
      message: 'Login realizado com sucesso',
      user: {
        id: user[0].id,
        email: user[0].email,
        name: user[0].name,
        role: user[0].role
      },
      token
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { password, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};