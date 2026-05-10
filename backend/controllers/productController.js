import { asyncHandler } from '../utils/asyncHandler.js';
import * as productService from '../services/productService.js';

export const list = asyncHandler(async (req, res) => {
  const result = await productService.listProducts(req.query);
  res.json(result);
});

export const getBySlug = asyncHandler(async (req, res) => {
  const item = await productService.getProductBySlug(req.params.slug);
  res.json({ item });
});

export const adminList = asyncHandler(async (req, res) => {
  const result = await productService.adminListProducts(req.query);
  res.json(result);
});

export const create = asyncHandler(async (req, res) => {
  const item = await productService.createProduct(req.body);
  res.status(201).json({ item });
});

export const update = asyncHandler(async (req, res) => {
  const item = await productService.updateProduct(req.params.id, req.body);
  res.json({ item });
});

export const remove = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  res.status(204).send();
});

export const uploadImage = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  const url = `/uploads/${file.filename}`;
  const image = await productService.addProductImage(req.params.id, {
    url,
    alt: req.body.alt,
    isPrimary: req.body.isPrimary
  });
  res.status(201).json({ image });
});

export const addVariant = asyncHandler(async (req, res) => {
  const variant = await productService.addVariant(req.params.id, req.body);
  res.status(201).json({ variant });
});
