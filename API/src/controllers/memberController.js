import { db } from '../config/database.js';
import { members } from '../models/members.js';
import { eq, count, sql } from 'drizzle-orm';
import { validationResult } from 'express-validator';

export const createMember = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, age, gender, whatsapp } = req.body;

    const newMember = await db.insert(members).values({
      name,
      age,
      gender,
      whatsapp
    }).returning();

    res.status(201).json({
      message: 'Membro criado com sucesso',
      member: newMember[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const getMembers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    let query = db.select().from(members);

    if (search) {
      query = query.where(sql`${members.name} ILIKE ${'%' + search + '%'}`);
    }

    const membersList = await query.limit(parseInt(limit)).offset(offset).orderBy(members.createdAt);

    // Contar total
    const totalResult = await db.select({ count: count() }).from(members);
    const total = totalResult[0].count;

    res.json({
      members: membersList,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const { id } = req.params;

    const member = await db.select().from(members).where(eq(members.id, parseInt(id))).limit(1);

    if (!member.length) {
      return res.status(404).json({ error: 'Membro não encontrado' });
    }

    res.json(member[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const updateMember = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { name, age, gender, whatsapp } = req.body;

    const updatedMember = await db.update(members)
      .set({
        name,
        age,
        gender,
        whatsapp,
        updatedAt: new Date()
      })
      .where(eq(members.id, parseInt(id)))
      .returning();

    if (!updatedMember.length) {
      return res.status(404).json({ error: 'Membro não encontrado' });
    }

    res.json({
      message: 'Membro atualizado com sucesso',
      member: updatedMember[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedMember = await db.delete(members)
      .where(eq(members.id, parseInt(id)))
      .returning();

    if (!deletedMember.length) {
      return res.status(404).json({ error: 'Membro não encontrado' });
    }

    res.json({ message: 'Membro deletado com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};