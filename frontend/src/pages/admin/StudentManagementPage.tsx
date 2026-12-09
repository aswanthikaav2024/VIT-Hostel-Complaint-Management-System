import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Student } from '../../types';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import {
  Users,
  Search,
  PlusCircle,
  Building,
  Mail,
  Phone,
  GraduationCap,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export const StudentManagementPage: React.FC = () => {
  const [students, setStudents] = useState<(Student & { user: any })[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // Add Student Form State
  const [registerNumber, setRegisterNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [hostelBlock, setHostelBlock] = useState('A Block (Men)');
  const [roomNumber, setRoomNumber] = useState('');
  const [floorNumber, setFloorNumber] = useState('3');
  const [programme, setProgramme] = useState('B.Tech Computer Science & Engineering');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const { success, error: toastError } = useToast();

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await adminService.getStudents();
      setStudents(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerNumber.trim() || !fullName.trim() || !email.trim() || !roomNumber.trim()) {
      toastError('Validation Error', 'Please fill in all mandatory fields.');
      return;
    }

    try {
      setSaving(true);
      await adminService.createStudent({
        registerNumber: registerNumber.trim().toUpperCase(),
        fullName: fullName.trim(),
        email: email.trim(),
        password: password || 'password123',
        hostelBlock,
        roomNumber: roomNumber.trim(),
        floorNumber: Number(floorNumber),
        programme,
        phone: phone.trim() || '+91 98401 00000',
      });
      success('Student Enrolled', 'Student account successfully created.');
      setIsAddModalOpen(false);
      // Reset form
      setRegisterNumber('');
      setFullName('');
      setEmail('');
      setRoomNumber('');
      loadStudents();
    } catch (err: any) {
      toastError('Enrollment Failed', err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.registerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.hostelBlock.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.roomNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Student Residents Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage student registrations, room allocations, and verified hostel contact details.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Enroll Student
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search student by name, register no, room or block..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none text-slate-900"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50/80 font-semibold text-slate-500 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-6 py-3.5 text-left">Student Profile</th>
                <th className="px-6 py-3.5 text-left">Register Number</th>
                <th className="px-6 py-3.5 text-left">Hostel Location</th>
                <th className="px-6 py-3.5 text-left">Programme & Year</th>
                <th className="px-6 py-3.5 text-left">Contact Info</th>
                <th className="px-6 py-3.5 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-vit-100 text-vit-800 font-bold flex items-center justify-center text-xs">
                        {s.fullName.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-900">{s.fullName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-mono font-semibold text-vit-700">
                    {s.registerNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">
                    <div className="font-semibold">{s.hostelBlock}</div>
                    <div className="text-[11px] text-slate-500">Room {s.roomNumber} (Floor {s.floorNumber || 1})</div>
                  </td>
                  <td className="px-6 py-4 max-w-xs text-slate-700">
                    <div className="truncate font-medium">{s.programme}</div>
                    <div className="text-[11px] text-slate-400">Year {s.yearOfStudy || 1}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    <div>{s.user?.email || 'N/A'}</div>
                    <div className="font-mono text-[11px] text-slate-500">{s.user?.phone || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      Active Resident
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Enroll New Student Resident"
        maxWidth="lg"
      >
        <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Register Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. 24BCE0999"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300 font-mono uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Aditi Sundaram"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Student Email *</label>
              <input
                type="email"
                required
                placeholder="aditi.s2024@vitstudent.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Phone Number</label>
              <input
                type="text"
                placeholder="+91 98401 55555"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Hostel Block *</label>
              <select
                value={hostelBlock}
                onChange={(e) => setHostelBlock(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              >
                <option value="A Block (Men)">A Block (Men)</option>
                <option value="B Block (Women)">B Block (Women)</option>
                <option value="C Block (Women)">C Block (Women)</option>
                <option value="D1 Block (Men)">D1 Block (Men)</option>
                <option value="D2 Block (Men)">D2 Block (Men)</option>
                <option value="E Block (Men)">E Block (Men)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Room Number *</label>
              <input
                type="text"
                required
                placeholder="304"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">Floor</label>
              <input
                type="number"
                value={floorNumber}
                onChange={(e) => setFloorNumber(e.target.value)}
                className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Programme</label>
            <input
              type="text"
              value={programme}
              onChange={(e) => setProgramme(e.target.value)}
              className="w-full p-2.5 bg-white rounded-xl border border-slate-300"
            />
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
              {saving ? 'Saving...' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
