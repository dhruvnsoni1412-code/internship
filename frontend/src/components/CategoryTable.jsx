/**
 * CategoryTable — displays categories in a table with edit / delete actions.
 *
 * Props:
 *   categories  — array of category objects
 *   onEdit      — (category) => void
 *   onDelete    — (categoryId) => void
 *   loading     — boolean
 */

const CategoryTable = ({ categories = [], onEdit, onDelete, loading = false }) => {
  if (loading) {
    return <div className="table-loading">Loading categories…</div>;
  }

  if (!categories.length) {
    return <div className="table-empty">No categories found. Create one above!</div>;
  }

  return (
    <div className="table-container">
      <table className="category-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat, idx) => (
            <tr key={cat.id}>
              <td>{idx + 1}</td>
              <td className="cell-name">{cat.name}</td>
              <td className="cell-desc">{cat.description || "—"}</td>
              <td>
                <span className={`badge ${cat.is_active ? "badge-active" : "badge-inactive"}`}>
                  {cat.is_active ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="cell-date">
                {cat.created_at ? new Date(cat.created_at).toLocaleDateString() : "—"}
              </td>
              <td className="cell-actions">
                <button className="btn btn-sm btn-edit" onClick={() => onEdit(cat)}>
                  Edit
                </button>
                <button className="btn btn-sm btn-delete" onClick={() => onDelete(cat.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CategoryTable;
