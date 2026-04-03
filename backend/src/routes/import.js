const router = require('express').Router();
const multer = require('multer');
const Part = require('../models/Part');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const SUPPLIER_FIELDS = {
  'LCSC Part Number':    'LCSC',
  'TME Part Number':     'TME',
  'Mouser Part Number':  'Mouser',
  'Digikey Part Number': 'Digikey',
};

function detectSupplier(raw) {
  for (const [field, supplier] of Object.entries(SUPPLIER_FIELDS)) {
    if (raw[field]) return { supplier, supplierPartNumber: raw[field] };
  }
  // fallback: try generic field
  if (raw['supplierPartNumber']) return { supplier: raw['supplier'] || 'Other', supplierPartNumber: raw['supplierPartNumber'] };
  return null;
}

function mapRecord(raw) {
  const detected = detectSupplier(raw);
  if (!detected) return null;

  return {
    supplier:               detected.supplier,
    supplierPartNumber:     detected.supplierPartNumber,
    manufacturerPartNumber: raw['Manufacture Part Number'] || raw['manufacturerPartNumber'] || '',
    manufacturer:           raw['Manufacturer'] || raw['manufacturer'] || '',
    package:                raw['Package'] || raw['package'] || '',
    description:            raw['Description'] || raw['description'] || '',
    orderBatch:             raw['Customer NO.'] || raw['orderBatch'] || '',
    quantity:               parseInt(raw['Order Qty.'] ?? raw['Quantity'] ?? raw['quantity']) || 0,
  };
}

function parseNdjson(text) {
  const results = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try { results.push(JSON.parse(trimmed)); } catch { /* skip bad lines */ }
  }
  return results;
}

// TME CSV: delimiter !, columns: Symbol!Opis!Producent!Symbol producenta!Ilość!Plik źródłowy
function parseTmeCsv(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const header = lines[0].split('!');
  return lines.slice(1).map(line => {
    const cols = line.split('!');
    const row = {};
    header.forEach((h, i) => { row[h] = cols[i] ?? ''; });
    return row;
  });
}

function mapTmeRecord(raw) {
  const supplierPartNumber = raw['Symbol'];
  if (!supplierPartNumber) return null;
  return {
    supplier:               'TME',
    supplierPartNumber,
    manufacturerPartNumber: raw['Symbol producenta'] || '',
    manufacturer:           raw['Producent'] || '',
    package:                '',
    description:            raw['Opis'] || '',
    orderBatch:             raw['Plik źródłowy'] || '',
    quantity:               parseInt(raw['Ilość']) || 0,
  };
}

router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

  const filename = req.file.originalname.toLowerCase();
  let raw;
  try {
    const text = req.file.buffer.toString('utf8').trim();
    if (filename.endsWith('.csv')) {
      raw = parseTmeCsv(text).map(mapTmeRecord).filter(Boolean);
    } else {
      const parsed = text.startsWith('[') ? JSON.parse(text) : parseNdjson(text);
      raw = parsed.map(mapRecord).filter(Boolean);
    }
  } catch (err) {
    return res.status(400).json({ error: `Parse error: ${err.message}` });
  }

  const docs = raw;
  if (docs.length === 0) return res.status(400).json({ error: 'No valid records found in file.' });

  const result = await Part.insertMany(docs);
  res.json({ total: docs.length, inserted: result.length });
});

module.exports = router;
