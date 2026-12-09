import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Staff, Department } from '../../types';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import {
  Wrench,
  Search,
  PlusCircle,
  Phone,
  Mail,
  Star,
  CheckCircle2,
  Clock,
  Shield,
} from 'lucide-react';

export const StaffManagementPage: React.FC = () => {
  const [staffList, setStaffList] = useState<(Staff & { user: any; department: Department })[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // Add Staff State
  const [staffId, setStaffId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState('1');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('Electrical Technician');
  const [shift, setShift] = useState('Day Shift (8:00 AM - 5:00 PM)');
  const [saving, setSaving] = useState(false);

  const { success, error: toastError } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const [staffData, deptsData] = await Promise.all([
        adminService.getStaff(),
        adminService.getDepartments(),
      ]);
      setStaffList(staffData);
      setDepartments(deptsData);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffId.trim() || !fullName.trim() || !email.trim() || !phone.trim()) {
      toastError('Validation Error', 'Please fill in all mandatory fields.');
      return;
    }

    try {
      setSaving(true);
      await adminService.createStaff({
        staffId: staffId.trim().toUpperCase(),
        fullName: fullName.trim(),
        email: email.trim(),
        password: 'staff123',
        departmentId: Number(departmentId),
        phone: phone.trim(),
        designation: designation.trim(),
        shift,
      });
      success('Staff Added', 'New maintenance technician profile created.');
      setIsAddModalOpen(false);
      setStaffId('');
      setFullName('');
      setEmail('');
      setPhone('');
      loadData();
    } catch (err: any) {
      toastError('Creation Failed', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = staffList.filter(
    (st) =>
      st.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.staffId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.department?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.designation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Maintenance Technicians & Staff Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Oversee on-duty staff, active task loads, departmental allocation, and student service ratings.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Add Technician
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search staff by name, ID, department or designation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none text-slate-900"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((st) => (
          <div
            key={st.id}
            className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 space-y-4 hover:border-vit-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-vit-50 border border-vit-200 text-vit-800 flex items-center justify-center font-bold text-sm">
                    {st.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{st.fullName}</h3>
                    <span className="text-[10px] font-mono font-bold text-vit-700 bg-vit-50 px-2 py-0.5 rounded border border-vit-200">
                      {st.staffId}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{st.rating || 5.0}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Department:</span>
                  <span className="font-semibold text-slate-900">{st.department?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Designation:</span>
                  <span className="font-medium text-slate-800">{st.designation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Shift Schedule:</span>
                  <span className="text-slate-700">{st.shift}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Direct Phone:</span>
                  <span className="font-mono text-slate-800 font-semibold">{st.phone}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {st.activeTasksCount} Active Work Order{st.activeTasksCount === 1 ? '' : 's'}
              </span>
              <span className="text-emerald-600 font-bold text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> On Duty
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Staff Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Maintenance Staff Member"
        maxWidth="md"
      >
        <form onSubmit={handleAddStaff} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Staff ID *</label>
              <input
                type="text"
                required
                placeholder="e.g. STF-ELEC-02"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300 font-mono uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. R. Subramanian"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Email *</label>
              <input
                type="email"
                required
                placeholder="staff.name@chennai.vit.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Phone *</label>
              <input
                type="text"
                required
                placeholder="+91 97890 00000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Department *</label>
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
              <label className="block font-semibold text-slate-700 mb-1.5">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Shift</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            >
              <option value="Day Shift (8:00 AM - 5:00 PM)">Day Shift (8:00 AM - 5:00 PM)</option>
              <option value="Morning Shift (6:00 AM - 2:00 PM)">Morning Shift (6:00 AM - 2:00 PM)</option>
              <option value="Evening Shift (2:00 PM - 10:00 PM)">Evening Shift (2:00 PM - 10:00 PM)</option>
              <option value="Night Emergency Shift">Night Emergency Shift</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Add Staff'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
