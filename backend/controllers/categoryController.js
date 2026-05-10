import { asyncHandler } from '../utils/asyncHandler.js';
import * as categoryService from '../services/categoryService.js';

export const list = asyncHandler(async (req, res) => {
  const items = await categoryService.listCategories();
  res.json({ items });
});

export const create = asyncHandler(async (req, res) => {
  const item = await categoryService.createCategory(req.body);
  res.status(201).json({ item });
});

export const update = asyncHandler(async (req, res) => {
  const item = await categoryService.updateCategory(req.params.id, req.body);
  res.json({ item });
});

export const remove = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  res.status(204).send();
});
