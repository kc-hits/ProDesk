import type { Request, Response } from 'express';

import {
  getGenres,
  getSubgenres,
  getMoods,
  getLicenses,
} from '../services/metadata.service.js';

// دریافت ژانرها
export const getGenresController = async (
  _req: Request,
  res: Response
) => {
  try {
    const genres = await getGenres();

    res.status(200).json({
      message: 'Genres retrieved successfully.',
      genres,
    });
  } catch (error) {
    console.error('Get genres error:', error);

    res.status(500).json({
      message: 'Failed to retrieve genres.',
    });
  }
};

// دریافت زیرژانرها
export const getSubgenresController = async (
  req: Request,
  res: Response
) => {
  try {
    const genreId = req.query.genreId as string | undefined;

    const subgenres = await getSubgenres(genreId);

    res.status(200).json({
      message: 'Subgenres retrieved successfully.',
      subgenres,
    });
  } catch (error) {
    console.error('Get subgenres error:', error);

    res.status(500).json({
      message: 'Failed to retrieve subgenres.',
    });
  }
};

// دریافت مودها
export const getMoodsController = async (
  _req: Request,
  res: Response
) => {
  try {
    const moods = await getMoods();

    res.status(200).json({
      message: 'Moods retrieved successfully.',
      moods,
    });
  } catch (error) {
    console.error('Get moods error:', error);

    res.status(500).json({
      message: 'Failed to retrieve moods.',
    });
  }
};

// دریافت لایسنس‌ها
export const getLicensesController = async (
  _req: Request,
  res: Response
) => {
  try {
    const licenses = await getLicenses();

    res.status(200).json({
      message: 'Licenses retrieved successfully.',
      licenses,
    });
  } catch (error) {
    console.error('Get licenses error:', error);

    res.status(500).json({
      message: 'Failed to retrieve licenses.',
    });
  }
};