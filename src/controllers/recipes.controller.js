import { validationResult } from 'express-validator';
import Recipe from '../models/Recipe.js';

export async function list(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Number(req.query.limit || 10));
    const sort = req.query.sort === 'title' ? 'title' : '-createdAt';
    const q = (req.query.q || '').trim();
    const where = q ? { title: new RegExp(q, 'i') } : {};
    const [data, total] = await Promise.all([
      Recipe.find(where).populate('ingredients').skip((page-1)*limit).limit(limit).sort(sort),
      Recipe.countDocuments(where)
    ]);
    res.json({ page, limit, total, data });
  } catch (e) { next(e); }
}

export async function getOne(req, res, next) {
  try {
    const it = await Recipe.findById(req.params.id).populate('ingredients').populate('comments.author','email');
    if (!it) return res.status(404).json({ error: 'Not found' });
    res.json(it);
  } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
    const { title, ingredients, steps } = req.body;
    const created = await Recipe.create({ title, ingredients, steps, createdBy: req.user.id });
    res.status(201).json(created);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const { title, ingredients, steps } = req.body;
    const updated = await Recipe.findByIdAndUpdate(req.params.id, { title, ingredients, steps }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const removed = await Recipe.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (e) { next(e); }
}

// CRUD #3: comments imbriqués (create/delete)
export async function addComment(req, res, next) {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(422).json({ error: 'text required' });
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: 'Not found' });
    recipe.comments.push({ author: req.user.id, text });
    await recipe.save();
    res.status(201).json(recipe);
  } catch (e) { next(e); }
}
export async function deleteComment(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ error: 'Not found' });
    recipe.comments.id(req.params.commentId)?.deleteOne();
    await recipe.save();
    res.status(204).send();
  } catch (e) { next(e); }
}
