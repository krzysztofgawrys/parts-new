import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchParts, createPart, updatePart, deletePart, importFile } from './api';
import PartsTable from './components/PartsTable';
import PartModal from './components/PartModal';

const SUPPLIERS = ['LCSC', 'TME', 'Mouser', 'Digikey', 'Other'];
const PAGE_SIZE = 50;

export default function App() {
  const [parts, setParts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [supplier, setSupplier] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [sort, setSort] = useState({ by: 'manufacturerPartNumber', dir: 'asc' });
  const [importing, setImporting] = useState(false);
  const importRef = useRef(null);
  const debounceRef = useRef(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const load = useCallback(async (q, sup, s, p) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchParts({ q, supplier: sup, sortBy: s.by, sortDir: s.dir, page: p, limit: PAGE_SIZE });
      setParts(data.parts);
      setTotal(data.total);
    } catch (err) {
      setError('Failed to load parts.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => load(query, supplier, sort, page), 250);
    return () => clearTimeout(debounceRef.current);
  }, [query, supplier, sort, page, load]);

  // reset page on search/filter/sort change
  useEffect(() => { setPage(1); }, [query, supplier, sort]);

  function handleSort(col) {
    setSort(s => s.by === col
      ? { by: col, dir: s.dir === 'asc' ? 'desc' : 'asc' }
      : { by: col, dir: 'asc' }
    );
  }

  async function handleSave(form) {
    if (modal && modal._id) {
      await updatePart(modal._id, form);
    } else {
      await createPart(form);
    }
    setModal(null);
    load(query, supplier, sort, page);
  }

  async function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setImporting(true);
    try {
      const result = await importFile(file);
      alert(`Imported ${result.inserted} parts.`);
      load(query, supplier, sort, page);
    } catch (err) {
      alert(`Import failed: ${err.message}`);
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(part) {
    if (!confirm(`Delete ${part.supplierPartNumber}?`)) return;
    await deletePart(part._id);
    load(query, supplier, sort, page);
  }

  return (
    <div className="app">
      <header>
        <h1>Parts DB</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <input ref={importRef} type="file" accept=".json,.csv" style={{ display: 'none' }} onChange={handleImport} />
          <button className="btn-secondary" style={{ height: 36 }} disabled={importing} onClick={() => importRef.current.click()}>
            {importing ? 'Importing…' : '↑ Import'}
          </button>
          <button className="btn-primary" onClick={() => setModal('add')}>+ Add Part</button>
        </div>
      </header>

      <main>
        <div className="toolbar">
          <input
            className="search-input"
            type="search"
            placeholder="Search all fields… (e.g. murata 0402 100nF)"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
          <div className="supplier-filters">
            <button
              className={`filter-btn ${supplier === '' ? 'active' : ''}`}
              onClick={() => setSupplier('')}
            >All</button>
            {SUPPLIERS.map(s => (
              <button
                key={s}
                className={`filter-btn ${supplier === s ? 'active' : ''}`}
                onClick={() => setSupplier(s === supplier ? '' : s)}
              >{s}</button>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination-top">
              <button className="btn-page" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>←</button>
              <span className="page-info">{page} / {totalPages}</span>
              <button className="btn-page" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>→</button>
            </div>
          )}
          <span className="count">{total} part{total !== 1 ? 's' : ''}</span>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <PartsTable
          parts={parts}
          loading={loading}
          sort={sort}
          onSort={handleSort}
          onEdit={part => setModal(part)}
          onDelete={handleDelete}
        />

        {totalPages > 1 && (
          <div className="pagination-bottom">
            <button className="btn-page" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span className="page-info">{page} / {totalPages}</span>
            <button className="btn-page" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </main>

      {modal !== null && (
        <PartModal
          part={modal === 'add' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
