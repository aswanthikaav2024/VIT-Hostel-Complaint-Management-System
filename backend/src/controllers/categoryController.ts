import { Request, Response } from 'express';
import { dbStore } from '../db/store.js';

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = dbStore.getCategories();
    res.json({
      success: true,
      data: categories,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, departmentId, icon, description, subcategories } = req.body;

    if (!name || !departmentId) {
      res.status(400).json({ success: false, message: 'Category name and Department are required.' });
      return;
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCategory = dbStore.createCategory({
      name,
      slug,
      departmentId: Number(departmentId),
      icon: icon || 'Wrench',
      description: description || '',
      isActive: true,
    });

    if (Array.isArray(subcategories)) {
      for (const sub of subcategories) {
        if (typeof sub === 'string' && sub.trim()) {
          dbStore.createSubcategory({
            categoryId: newCategory.id,
            name: sub.trim(),
            isActive: true,
          });
        }
      }
    }

    const populated = dbStore.getCategoryById(newCategory.id);
    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: populated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, departmentId, icon, description, isActive } = req.body;

    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (departmentId !== undefined) updates.departmentId = Number(departmentId);
    if (icon !== undefined) updates.icon = icon;
    if (description !== undefined) updates.description = description;
    if (isActive !== undefined) updates.isActive = Boolean(isActive);

    const updated = dbStore.updateCategory(id, updates);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Category not found.' });
      return;
    }

    res.json({
      success: true,
      message: 'Category updated successfully.',
      data: dbStore.getCategoryById(id),
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addSubcategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const categoryId = parseInt(req.params.id, 10);
    const { name } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({ success: false, message: 'Subcategory name is required.' });
      return;
    }

    const newSub = dbStore.createSubcategory({
      categoryId,
      name: name.trim(),
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Subcategory added successfully.',
      data: newSub,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
