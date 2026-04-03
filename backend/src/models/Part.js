const mongoose = require('mongoose');

const SUPPLIERS = ['LCSC', 'TME', 'Mouser', 'Digikey', 'Other'];

const partSchema = new mongoose.Schema({
  supplier:               { type: String, enum: SUPPLIERS, required: true },
  supplierPartNumber:     { type: String, required: true, trim: true },
  manufacturerPartNumber: { type: String, default: '', trim: true },
  manufacturer:           { type: String, default: '', trim: true },
  package:                { type: String, default: '', trim: true },
  description:            { type: String, default: '', trim: true },
  orderBatch:             { type: String, default: '', trim: true },
  quantity:               { type: Number, default: 0, min: 0 },
}, { timestamps: true });

partSchema.index({ supplier: 1, supplierPartNumber: 1 });
partSchema.index({ manufacturer: 1 });
partSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Part', partSchema);
module.exports.SUPPLIERS = SUPPLIERS;
