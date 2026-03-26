/**
 * CategoryForm — reusable form for creating / editing a category.
 *
 * Props:
 *   initialData  — { name, description, is_active } or null for create mode
 *   onSubmit     — async (formData) => void
 *   onCancel     — () => void
 *   isEditing    — boolean
 */

import { useState, useEffect } from "react";

const CategoryForm = ({ initialData = null, onSubmit, onCancel, isEditing = false }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setDescription(initialData.description || "");
      setIsActive(initialData.is_active ?? true);
    }
  }, [initialData]);

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = "Category name is required";
    if (name.trim().length > 100) errs.name = "Name must be under 100 characters";
    if (description && description.length > 500)
      errs.description = "Description must be under 500 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        is_active: isActive,
      });
      if (!isEditing) {
        setName("");
        setDescription("");
        setIsActive(true);
      }
    } catch {
      // error handled by parent
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="category-form">
      <h3 className="form-title">{isEditing ? "Edit Category" : "Create New Category"}</h3>

      <div className="form-group">
        <label htmlFor="cat-name">Name *</label>
        <input
          id="cat-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter category name"
          className={errors.name ? "input-error" : ""}
        />
        {errors.name && <span className="error-text">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="cat-desc">Description</label>
        <textarea
          id="cat-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          rows={3}
          className={errors.description ? "input-error" : ""}
        />
        {errors.description && <span className="error-text">{errors.description}</span>}
      </div>

      <div className="form-group checkbox-group">
        <label htmlFor="cat-active">
          <input
            id="cat-active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          Active
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving…" : isEditing ? "Update" : "Create"}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default CategoryForm;
