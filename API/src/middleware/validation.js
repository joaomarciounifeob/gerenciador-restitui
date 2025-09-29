import { body } from 'express-validator';

export const validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email deve ser válido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres'),
  body('name')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Nome deve ter entre 2 e 255 caracteres'),
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('Role deve ser admin ou user')
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email deve ser válido'),
  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória')
];

export const validateMember = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Nome deve ter entre 2 e 255 caracteres'),
  body('age')
    .isInt({ min: 1, max: 120 })
    .withMessage('Idade deve ser um número entre 1 e 120'),
  body('gender')
    .isIn(['masculino', 'feminino'])
    .withMessage('Gênero deve ser masculino ou feminino'),
  body('whatsapp')
    .matches(/^\(\d{2}\)\s\d{4,5}-\d{4}$/)
    .withMessage('WhatsApp deve estar no formato (00) 00000-0000')
];