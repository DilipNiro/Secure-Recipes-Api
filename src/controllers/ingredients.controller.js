import { validationResult } from 'express-validator';
import Ingredient from '../models/Ingredient.js';

export async function list(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Number(req.query.limit || 10));
    const q = (req.query.q || '').trim();
    const where = q ? { name: new RegExp(q, 'i') } : {};
    const [data, total] = await Promise.all([
      Ingredient.find(where).skip((page-1)*limit).limit(limit),
      Ingredient.countDocuments(where)
    ]);
    res.json({ page, limit, total, data });
  } catch (e) { next(e); }
}
export async function getOne(req, res, next) {
  try {
    const it = await Ingredient.findById(req.params.id);
    if (!it) return res.status(404).json({ error: 'Not found' });
    res.json(it);
  } catch (e) { next(e); }
}
export async function create(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
    const created = await Ingredient.create({ name: req.body.name });
    res.status(201).json(created);
  } catch (e) { next(e); }
}
export async function update(req, res, next) {
  try {
    const updated = await Ingredient.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (e) { next(e); }
}
export async function remove(req, res, next) {
  try {
    const removed = await Ingredient.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (e) { next(e); }
}
