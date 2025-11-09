import { Router } from 'express';
import { body } from 'express-validator';
import { auth } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/roles.js';
import * as c from '../controllers/ingredients.controller.js';

const r = Router();

r.get('/', c.list);
r.get('/:id', c.getOne);
r.post('/',
  auth,                                    // protégé
  body('name').isString().trim().isLength({ min: 2 }),
  c.create
);
r.put('/:id',
  auth,
  body('name').isString().trim().isLength({ min: 2 }),
  c.update
);
// RBAC: suppression réservée admin
r.delete('/:id', auth, requireRole('admin'), c.remove);

export default r;
