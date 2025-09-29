import express from 'express';
import {
  createMember,
  getMembers,
  getMemberById,
  updateMember,
  deleteMember
} from '../controllers/memberController.js';
import { validateMember } from '../middleware/validation.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

// POST /api/members - Criar membro (qualquer usuário autenticado)
router.post('/', validateMember, createMember);

// GET /api/members - Listar membros (qualquer usuário autenticado)
router.get('/', getMembers);

// GET /api/members/:id - Buscar membro por ID (qualquer usuário autenticado)
router.get('/:id', getMemberById);

// PUT /api/members/:id - Atualizar membro (apenas admin)
router.put('/:id', requireAdmin, validateMember, updateMember);

// DELETE /api/members/:id - Deletar membro (apenas admin)
router.delete('/:id', requireAdmin, deleteMember);

export default router;