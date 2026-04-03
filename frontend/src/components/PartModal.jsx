import { useState, useEffect } from 'react';

const SUPPLIERS = ['LCSC', 'TME', 'Mouser', 'Digikey', 'Other'];

const EMPTY = {
  supplier: 'LCSC',
  supplierPartNumber: '',
  manufacturerPartNumber: '',
  manufacturer: '',
  package: '',
  description: '',
  orderBatch: '',
  quantity: '',
};

export default function PartModal({ part, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (part) {
      setForm({ ...EMPTY, ...part });
    } else {
      setForm(EMPTY);
    }
    setError('');
  }, [part]);

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.supplierPartNumber.trim()) {
      setError('Supplier Part Number is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{part ? 'Edit Part' : 'Add Part'}</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="field required">
                <label>Supplier</label>
                <select value={form.supplier} onChange={e => set('supplier', e.target.value)}>
                  {SUPPLIERS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field required">
                <label>Supplier Part Number</label>
                <input
                  value={form.supplierPartNumber}
                  onChange={e => set('supplierPartNumber', e.target.value)}
                  placeholder="e.g. C123456"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label>Manufacturer Part Number</label>
                <input
                  value={form.manufacturerPartNumber}
                  onChange={e => set('manufacturerPartNumber', e.target.value)}
                  placeholder="e.g. GRM155R61A104KA01D"
                />
              </div>
              <div className="field">
                <label>Manufacturer</label>
                <input
                  value={form.manufacturer}
                  onChange={e => set('manufacturer', e.target.value)}
                  placeholder="e.g. Murata"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="field">
                <label>Package</label>
                <input
                  value={form.package}
                  onChange={e => set('package', e.target.value)}
                  placeholder="e.g. 0402"
                />
              </div>
              <div className="field">
                <label>Order Batch</label>
                <input
                  value={form.orderBatch}
                  onChange={e => set('orderBatch', e.target.value)}
                  placeholder="e.g. 2024-Q1"
                />
              </div>
            </div>

            <div className="field">
              <label>Description</label>
              <input
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="e.g. 100nF 10V X5R capacitor"
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label>Quantity</label>
                <input
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={e => set('quantity', e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
