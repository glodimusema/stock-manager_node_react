import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getAllProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true }
    });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true }
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, sku, price, unit, categoryId } = req.body;
    const product = await prisma.product.create({
      data: {
        name,
        sku,
        price: Number(price),
        unit,
        categoryId: Number(categoryId)
      }
    });
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const { name, sku, price, unit, categoryId } = req.body;
    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        sku,
        price: Number(price),
        unit,
        categoryId: Number(categoryId)
      }
    });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

// Récupérer les produits filtrés par date
export const getProductDate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({ message: 'Les paramètres start et end sont requis' });
    }

    const products = await prisma.product.findMany({
      where: {
        createdAt: {
          gte: new Date(start as string),
          lte: new Date(end as string),
        },
      },
      include: { category: true },
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
};