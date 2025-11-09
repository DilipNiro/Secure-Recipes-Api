import { Router } from 'express';
import { body } from 'express-validator';
import { register, login } from '../controllers/auth.controller.js';

const r = Router();

r.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('role').optional().isIn(['user','admin']),
  register
);

r.post('/login',
  body('email').isEmail(),
  body('password').isString().notEmpty(),
  login
);

export default r;
