import express from 'express'
import Model from '../models/Model.js'

const router = express.Router()

// Get all models (public)
router.get('/', async (req, res) => {
  try {
    const models = await Model.find().sort({ createdAt: -1 });
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get models by city
router.get('/city/:city', async (req, res) => {
  try {
    const models = await Model.find({ city: req.params.city });
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single model by ID
router.get('/:id', async (req, res) => {
  try {
    const model = await Model.findById(req.params.id);
    if (!model) return res.status(404).json({ error: 'Model not found' });
    res.json(model);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;