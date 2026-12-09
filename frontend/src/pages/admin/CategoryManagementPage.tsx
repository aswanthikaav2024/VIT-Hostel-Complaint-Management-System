import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Category, Department } from '../../types';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import {
  Layers,
  PlusCircle,
  Tag,
  CheckCircle2,
  Wrench,
  Edit2,
  Plus,
} from 'lucide-react';

export const CategoryManagementPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Add Category Modal
  const [isAddCatModalOpen, setIsAddCatModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [departmentId, setDepartmentId] = useState('1');
  const [catDesc, setCatDesc] = useState('');
  const [subcategoriesStr, setSubcategoriesStr] = useState('Subcategory 1, Subcategory 2');

  // Add Subcategory Modal
  const [selectedCatForSub, setSelectedCatForSub] = useState<Category | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const [isAddSubModalOpen, setIsAddSubModalOpen] = useState(false);

  const { success, error: toastError } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [cats, depts] = await Promise.all([
        adminService.getCategories(),
        adminService.getDepartments(),
      ]);
      setCategories(cats);
      setDepartments(depts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() || !departmentId) {
      toastError('Validation Error', 'Category name and Department are required.');
      return;
    }

    try {
      const subList = subcategoriesStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await adminService.createCategory({
        name: catName.trim(),
        departmentId: Number(departmentId),
        description: catDesc.trim(),
        icon: 'Wrench',
        subcategories: subList,
      });

      success('Category Added', 'New complaint category created.');
      setIsAddCatModalOpen(false);
      setCatName('');
      setCatDesc('');
      loadData();
    } catch (err: any) {
      toastError('Failed', err.message);
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatForSub || !newSubName.trim()) return;

    try {
      await adminService.addSubcategory(selectedCatForSub.id, newSubName.trim());
      success('Subcategory Added', `Added to ${selectedCatForSub.name}.`);
      setIsAddSubModalOpen(false);
      setNewSubName('');
      loadData();
    } catch (err: any) {
      toastError('Failed', err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Complaint Categories & Subcategories
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure dynamic category hierarchies and auto-routing to responsible maintenance departments.
          </p>
        </div>

        <button
          onClick={() => setIsAddCatModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-vit-700 bg-vit-50 px-2.5 py-1 rounded-md border border-vit-200">
                  {cat.department?.code || 'MAINT'}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Active
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 mt-3">{cat.name}</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.description}</p>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Subcategories ({cat.subcategories?.length || 0})
                  </span>
                  <button
                    onClick={() => {
                      setSelectedCatForSub(cat);
                      setIsAddSubModalOpen(true);
                    }}
                    className="text-[10px] font-bold text-vit-700 hover:text-vit-900 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {cat.subcategories?.map((sub) => (
                    <span
                      key={sub.id}
                      className="text-[10px] font-medium bg-slate-50 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Dept: {cat.department?.name}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Category Modal */}
      <Modal
        isOpen={isAddCatModalOpen}
        onClose={() => setIsAddCatModalOpen(false)}
        title="Create New Complaint Category"
        maxWidth="md"
      >
        <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Category Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Elevator & Lift Services"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Assigned Department *</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Summary of issues handled under this category..."
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Initial Subcategories (Comma-separated)
            </label>
            <input
              type="text"
              value={subcategoriesStr}
              onChange={(e) => setSubcategoriesStr(e.target.value)}
              placeholder="Door Stuck, Power Trip, Button Failure"
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddCatModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs"
            >
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Subcategory Modal */}
      <Modal
        isOpen={isAddSubModalOpen}
        onClose={() => setIsAddSubModalOpen(false)}
        title={`Add Subcategory to ${selectedCatForSub?.name || 'Category'}`}
        maxWidth="sm"
      >
        <form onSubmit={handleAddSubcategory} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Subcategory Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Geyser Element Replacement"
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddSubModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs"
            >
              Add Subcategory
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
