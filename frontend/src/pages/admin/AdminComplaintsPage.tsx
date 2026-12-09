import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import { adminService } from '../../services/adminService';
import { Complaint, Category, Staff } from '../../types';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import { AssignmentModal } from '../../components/complaints/AssignmentModal';
import { Pagination } from '../../components/common/Pagination';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import {
  Search,
  Filter,
  Download,
  RotateCcw,
  SlidersHorizontal,
  FileSpreadsheet,
  PlusCircle,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';

export const AdminComplaintsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || 'ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>(searchParams.get('priority') || 'ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('categoryId') || 'ALL');
  const [hostelBlockFilter, setHostelBlockFilter] = useState<string>(searchParams.get('hostelBlock') || 'ALL');
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('search') || '');
  const [currentPage, setCurrentPage] = useState<number>(Number(searchParams.get('page')) || 1);

  // Modals
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);

  const { success, error: toastError } = useToast();

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [cats, staff] = await Promise.all([
          adminService.getCategories(),
          adminService.getStaff(),
        ]);
        setCategories(cats);
        setStaffList(staff);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMetadata();
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined,
        categoryId: categoryFilter !== 'ALL' ? Number(categoryFilter) : undefined,
        hostelBlock: hostelBlockFilter !== 'ALL' ? hostelBlockFilter : undefined,
        search: searchQuery.trim() || undefined,
        page: currentPage,
        limit: 12,
      });

      if (res && res.data) {
        setComplaints(res.data);
        setTotalItems(res.pagination?.total || 0);
        setTotalPages(res.pagination?.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load admin complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [statusFilter, priorityFilter, categoryFilter, hostelBlockFilter, searchQuery, currentPage]);

  const handleAssignSuccess = async (data: any) => {
    try {
      await complaintService.assignStaff(data.complaintId, {
        staffId: data.staffId,
        expectedCompletionDate: data.expectedCompletionDate,
        priority: data.priority,
        adminNotes: data.adminNotes,
      });
      success('Complaint Assigned', 'Technician dispatched and resident notified.');
      loadComplaints();
    } catch (err: any) {
      toastError('Assignment Failed', err.response?.data?.message || err.message);
    }
  };

  const handleExportCsv = async () => {
    try {
      setExportingCsv(true);
      const blob = await adminService.exportCsv({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined,
        categoryId: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        hostelBlock: hostelBlockFilter !== 'ALL' ? hostelBlockFilter : undefined,
      });

      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `VIT_Chennai_Complaints_Export_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      success('CSV Export Downloaded', 'Master complaint log saved.');
    } catch (err: any) {
      toastError('Export Failed', err.message);
    } finally {
      setExportingCsv(false);
    }
  };

  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setCategoryFilter('ALL');
    setHostelBlockFilter('ALL');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Master Complaints Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Complete management, filtering, technician assignment, and status control for all hostel requests.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={exportingCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs transition-colors self-start sm:self-auto"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          {exportingCsv ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-semibold">
        {[
          { key: 'ALL', label: 'All Tickets' },
          { key: 'SUBMITTED', label: 'Pending Review' },
          { key: 'ASSIGNED', label: 'Assigned' },
          { key: 'IN_PROGRESS', label: 'In Progress' },
          { key: 'RESOLVED', label: 'Resolved' },
          { key: 'CLOSED', label: 'Closed' },
          { key: 'REOPENED', label: 'Reopened' },
          { key: 'REJECTED', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setStatusFilter(tab.key);
              setCurrentPage(1);
            }}
            className={`px-4 py-2.5 rounded-t-xl transition-colors whitespace-nowrap ${
              statusFilter === tab.key
                ? 'bg-white text-vit-800 border-t-2 border-x border-slate-200 border-t-vit-700 shadow-2xs font-bold'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Search */}
        <div className="sm:col-span-4 relative">
          <input
            type="text"
            placeholder="Search code, resident, room, description..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none text-slate-900"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category */}
        <div className="sm:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full text-xs rounded-xl border-slate-200 border p-2 bg-slate-50 focus:bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Hostel Block */}
        <div className="sm:col-span-2">
          <select
            value={hostelBlockFilter}
            onChange={(e) => {
              setHostelBlockFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full text-xs rounded-xl border-slate-200 border p-2 bg-slate-50 focus:bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
          >
            <option value="ALL">All Blocks</option>
            <option value="A Block (Men)">A Block (Men)</option>
            <option value="B Block (Women)">B Block (Women)</option>
            <option value="C Block (Women)">C Block (Women)</option>
            <option value="D1 Block (Men)">D1 Block (Men)</option>
            <option value="D2 Block (Men)">D2 Block (Men)</option>
            <option value="E Block (Men)">E Block (Men)</option>
          </select>
        </div>

        {/* Priority */}
        <div className="sm:col-span-2">
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full text-xs rounded-xl border-slate-200 border p-2 bg-slate-50 focus:bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {/* Reset */}
        <div className="sm:col-span-1 flex items-center justify-end">
          <button
            onClick={handleResetFilters}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
            title="Reset Filters"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Master Table */}
      <ComplaintTable
        complaints={complaints}
        role="ADMIN"
        isLoading={loading}
        onAssign={(c) => {
          setSelectedComplaint(c);
          setIsAssignModalOpen(true);
        }}
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={12}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {/* Assignment Modal */}
      <AssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        complaint={selectedComplaint}
        onAssignSuccess={handleAssignSuccess}
      />
    </div>
  );
};
