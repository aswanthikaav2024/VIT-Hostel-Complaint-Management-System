import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import { publicService } from '../../services/publicService';
import { Complaint, Category } from '../../types';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import { Pagination } from '../../components/common/Pagination';
import {
  PlusCircle,
  Search,
  Filter,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';

export const MyComplaintsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Filters state
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || 'ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>(searchParams.get('priority') || 'ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('categoryId') || 'ALL');
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('search') || '');
  const [currentPage, setCurrentPage] = useState<number>(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const cats = await publicService.getCategories();
        setCategories(cats);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        priority: priorityFilter !== 'ALL' ? priorityFilter : undefined,
        categoryId: categoryFilter !== 'ALL' ? Number(categoryFilter) : undefined,
        search: searchQuery.trim() || undefined,
        page: currentPage,
        limit: 10,
      });

      if (res && res.data) {
        setComplaints(res.data);
        setTotalItems(res.pagination?.total || 0);
        setTotalPages(res.pagination?.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [statusFilter, priorityFilter, categoryFilter, searchQuery, currentPage]);

  const handleStatusTab = (st: string) => {
    setStatusFilter(st);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setCategoryFilter('ALL');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Complaints
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track real-time maintenance tickets, on-site technician updates, and resolution statuses.
          </p>
        </div>

        <Link
          to="/student/complaints/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          New Complaint
        </Link>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 text-xs font-semibold">
        {[
          { key: 'ALL', label: 'All Complaints' },
          { key: 'SUBMITTED', label: 'Pending Review' },
          { key: 'ASSIGNED', label: 'Assigned' },
          { key: 'IN_PROGRESS', label: 'In Progress' },
          { key: 'RESOLVED', label: 'Awaiting Confirmation' },
          { key: 'CLOSED', label: 'Closed' },
          { key: 'REOPENED', label: 'Reopened' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleStatusTab(tab.key)}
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

      {/* Search & Select Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-3">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <input
            type="text"
            placeholder="Search by ID, keyword, title, room..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:ring-2 focus:ring-vit-600 focus:outline-none text-slate-900"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category Filter */}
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

        {/* Priority Filter */}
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

        {/* Reset button */}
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

      {/* Complaints Table */}
      <ComplaintTable complaints={complaints} role="STUDENT" isLoading={loading} />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={10}
        onPageChange={(page) => setCurrentPage(page)}
      />
    </div>
  );
};
