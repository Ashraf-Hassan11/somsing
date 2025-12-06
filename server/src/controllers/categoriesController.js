import { getUniqueCategories } from '../services/mediaService.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await getUniqueCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
}; 