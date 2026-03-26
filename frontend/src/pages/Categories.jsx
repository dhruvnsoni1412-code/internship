/**
 * Categories page — admin CRUD interface for category management.
 */

import { useState } from "react";
import useCategories from "../hooks/useCategories";
import CategoryForm from "../components/CategoryForm";
import CategoryTable from "../components/CategoryTable";
import "./Categories.css";

const Categories = () => {
  const { categories, loading, error, create, update, remove } = useCategories();
  const [editingCategory, setEditingCategory] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (formData) => {
    await create(formData);
    setShowForm(false);
  };

  const handleUpdate = async (formData) => {
    if (editingCategory) {
      await update(editingCategory.id, formData);
      setEditingCategory(null);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      await remove(id);
    }
  };

  const handleCancel = () => {
    setEditingCategory(null);
    setShowForm(false);
  };

  return (
    <div className="categories-page">
      <div className="categories-container">
        <div className="categories-header">
          <h1>Category Management</h1>
          <p>Create, edit, and manage jewellery categories</p>
          {!showForm && (
            <button
              className="btn btn-primary"
              onClick={() => { setEditingCategory(null); setShowForm(true); }}
            >
              + New Category
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {showForm && (
          <div className="form-section">
            <CategoryForm
              initialData={editingCategory}
              onSubmit={editingCategory ? handleUpdate : handleCreate}
              onCancel={handleCancel}
              isEditing={!!editingCategory}
            />
          </div>
        )}

        <div className="table-section">
          <CategoryTable
            categories={categories}
            onEdit={handleEdit}
            onDelete={handleDelete}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default Categories;
