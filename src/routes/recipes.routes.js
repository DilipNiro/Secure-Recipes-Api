import { Router } from 'express';
import { body } from 'express-validator';
import { auth } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/roles.js';
import * as c from '../controllers/recipes.controller.js';

const r = Router();

r.get('/', c.list);
r.get('/:id', c.getOne);
r.post('/',
  auth,
  body('title').isString().isLength({ min: 2 }),
  body('ingredients').isArray().optional(),
  body('steps').isArray().optional(),
  c.create
);
r.put('/:id', auth, c.update);
r.delete('/:id', auth, requireRole('admin'), c.remove);

// comments
r.post('/:id/comments', auth, c.addComment);
r.delete('/:id/comments/:commentId', auth, requireRole('admin'), c.deleteComment);

export default r;
