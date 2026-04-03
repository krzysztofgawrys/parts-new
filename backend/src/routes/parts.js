const router = require('express').Router();
const Part = require('../models/Part');

const SEARCHABLE = [
  'supplier',
  'supplierPartNumber',
  'manufacturerPartNumber',
  'manufacturer',
  'package',
  'description',
  'orderBatch',
];

const SORTABLE = new Set([
  'supplier', 'supplierPartNumber', 'manufacturerPartNumber',
  'manufacturer', 'package', 'description', 'orderBatch', 'quantity', 'createdAt',
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilter({ q, supplier }) {
  const filter = {};

  if (supplier) filter.supplier = supplier;

  if (q && q.trim()) {
    const words = q.trim().split(/\s+/).filter(Boolean);
    filter.$and = words.map(word => {
      const safe = escapeRegex(word);
      return { $or: SEARCHABLE.map(field => ({ [field]: { $regex: safe, $options: 'i' } })) };
    });
  }

  return filter;
}

router.get('/', async (req, res) => {
  try {
    const { q, supplier, page = 1, limit = 100, sortBy = 'createdAt', sortDir = 'desc' } = req.query;
    const filter = buildFilter({ q, supplier });
    const skip = (Number(page) - 1) * Number(limit);
    const sortField = SORTABLE.has(sortBy) ? sortBy : 'createdAt';
    const sortOrder = sortDir === 'asc' ? 1 : -1;

    const [parts, total] = await Promise.all([
      Part.find(filter).sort({ [sortField]: sortOrder }).skip(skip).limit(Number(limit)),
      Part.countDocuments(filter),
    ]);

    res.json({ parts, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const part = await Part.findById(req.params.id);
    if (!part) return res.status(404).json({ error: 'Not found' });
    res.json(part);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const part = await Part.create(req.body);
    res.status(201).json(part);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const part = await Part.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!part) return res.status(404).json({ error: 'Not found' });
    res.json(part);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const part = await Part.findByIdAndDelete(req.params.id);
    if (!part) return res.status(404).json({ error: 'Not found' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
