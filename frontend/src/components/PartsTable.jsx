const COLUMNS = [
  { label: 'Supplier',     field: 'supplier' },
  { label: 'Supplier PN',  field: 'supplierPartNumber' },
  { label: 'MPN',          field: 'manufacturerPartNumber' },
  { label: 'Manufacturer', field: 'manufacturer' },
  { label: 'Package',      field: 'package' },
  { label: 'Description',  field: 'description' },
  { label: 'Order Batch',  field: 'orderBatch' },
  { label: 'Quantity',     field: 'quantity', numeric: true },
];

function SortIcon({ field, sort }) {
  if (sort.by !== field) return <span className="sort-icon sort-none">⇅</span>;
  return <span className="sort-icon sort-active">{sort.dir === 'asc' ? '↑' : '↓'}</span>;
}

export default function PartsTable({ parts, loading, sort, onSort, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="table-wrap">
        <table>
          <tbody>
            <tr className="state-row"><td colSpan={9}>Loading…</td></tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {COLUMNS.map(col => (
              <th
                key={col.field}
                className="th-sortable"
                style={col.numeric ? { textAlign: 'right' } : undefined}
                onClick={() => onSort(col.field)}
              >
                {col.label} <SortIcon field={col.field} sort={sort} />
              </th>
            ))}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {parts.length === 0 ? (
            <tr className="state-row"><td colSpan={9}>No parts found.</td></tr>
          ) : parts.map(p => (
            <tr key={p._id}>
              <td className="td-supplier">
                <span className={`sup-${p.supplier}`}>{p.supplier}</span>
              </td>
              <td className="td-pn">{p.supplierPartNumber}</td>
              <td className="td-pn">{p.manufacturerPartNumber}</td>
              <td>{p.manufacturer}</td>
              <td>{p.package}</td>
              <td className="td-desc">{p.description}</td>
              <td>{p.orderBatch}</td>
              <td className="td-num">{p.quantity}</td>
              <td>
                <div className="actions">
                  <button className="btn-icon btn-edit" title="Edit" onClick={() => onEdit(p)}>✎</button>
                  <button className="btn-icon btn-delete" title="Delete" onClick={() => onDelete(p)}>✕</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
