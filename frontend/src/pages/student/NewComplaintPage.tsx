import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { complaintService } from '../../services/complaintService';
import { publicService } from '../../services/publicService';
import { Category, Subcategory, ComplaintPriority } from '../../types';
import {
  FileText,
  Upload,
  Image,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  X,
  HelpCircle,
  Building,
  Phone,
  Clock,
  Flame,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Utensils,
} from 'lucide-react';

export const NewComplaintPage: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const student = user?.studentProfile;

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [hostelBlock, setHostelBlock] = useState<string>(student?.hostelBlock || 'A Block (Men)');
  const [roomNumber, setRoomNumber] = useState<string>(student?.roomNumber || '304');
  const [messName, setMessName] = useState<string>('Sakthi Mess');
  const [foodType, setFoodType] = useState<string>('Veg');
  const [priority, setPriority] = useState<ComplaintPriority>('MEDIUM');
  const [preferredSlot, setPreferredSlot] = useState<string>('Morning (9:00 AM - 12:00 PM)');
  const [contactPhone, setContactPhone] = useState<string>(user?.phone || '+91 98401 23456');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [submittingDraft, setSubmittingDraft] = useState<boolean>(false);
  const [submittedComplaint, setSubmittedComplaint] = useState<any>(null);

  // Load categories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await publicService.getCategories();
        setCategories(data);
        if (data.length > 0) {
          setSelectedCategoryId(String(data[0].id));
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Update subcategories when category changes
  const activeCategory = categories.find((c) => String(c.id) === selectedCategoryId);
  const activeSubcategories = activeCategory?.subcategories || [];
  const isMessCategory = activeCategory?.name.toLowerCase().includes('mess') || activeCategory?.slug === 'mess';

  useEffect(() => {
    if (activeSubcategories.length > 0) {
      setSelectedSubcategoryId(String(activeSubcategories[0].id));
    } else {
      setSelectedSubcategoryId('');
    }
  }, [selectedCategoryId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEvidenceFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeFile = () => {
    setEvidenceFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleFormSubmit = async (isDraft: boolean = false) => {
    if (!title.trim() || !description.trim() || !selectedCategoryId || !hostelBlock || !roomNumber) {
      toastError('Mandatory Fields Missing', 'Please fill in Title, Description, Category, Block and Room Number.');
      return;
    }

    try {
      if (isDraft) setSubmittingDraft(true);
      else setLoading(true);

      const formData = new FormData();
      formData.append('categoryId', selectedCategoryId);
      if (selectedSubcategoryId) formData.append('subcategoryId', selectedSubcategoryId);
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('hostelBlock', hostelBlock.trim());
      formData.append('roomNumber', roomNumber.trim());
      if (isMessCategory) {
        formData.append('messName', messName);
        formData.append('foodType', foodType);
      }
      formData.append('priority', priority);
      formData.append('preferredSlot', preferredSlot);
      formData.append('contactPhone', contactPhone.trim());
      formData.append('isDraft', String(isDraft));

      if (evidenceFile) {
        formData.append('evidence', evidenceFile);
      }

      const res = await complaintService.createComplaint(formData);
      setSubmittedComplaint(res.complaint);
      success(
        'Complaint Submitted Successfully',
        `Your complaint ${res.complaint.complaintCode} has been registered.`
      );
    } catch (err: any) {
      toastError('Submission Failed', err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
      setSubmittingDraft(false);
    }
  };

  // Success Confirmation Screen
  if (submittedComplaint) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center space-y-6 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200 shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Complaint Registered Successfully
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-2">
              Complaint ID: <span className="text-vit-700 font-mono">{submittedComplaint.complaintCode}</span>
            </h1>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Your ticket has been logged with the Hostel Warden Office and routed to the maintenance supervisor.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-left space-y-2 max-w-md mx-auto">
            <div className="flex justify-between border-b border-slate-200 pb-1.5">
              <span className="text-slate-500">Title:</span>
              <span className="font-semibold text-slate-900 line-clamp-1">{submittedComplaint.title}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1.5">
              <span className="text-slate-500">Location:</span>
              <span className="font-semibold text-slate-900">
                {submittedComplaint.hostelBlock} • Room {submittedComplaint.roomNumber}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1.5">
              <span className="text-slate-500">Category:</span>
              <span className="font-semibold text-slate-900">{submittedComplaint.category?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Priority & SLA:</span>
              <span className="font-bold text-vit-700">{submittedComplaint.priority} Priority</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/student/complaints/${submittedComplaint.id}`}
              className="px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white text-xs font-bold rounded-xl transition-colors shadow-md"
            >
              Track Complaint Timeline
            </Link>
            <Link
              to="/student/dashboard"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <Link
          to="/student/complaints"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-vit-700 hover:text-vit-900 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Complaints
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Register Hostel Maintenance Complaint
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Submit details for room fixtures, electrical, plumbing, mess, Wi-Fi or sanitation issues.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleFormSubmit(false);
          }}
          className="space-y-6"
        >
          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Complaint Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                required
                className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 focus:ring-2 focus:ring-vit-600 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.department?.name || 'Department'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Complaint Type / Subcategory <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedSubcategoryId}
                onChange={(e) => setSelectedSubcategoryId(e.target.value)}
                required
                className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 focus:ring-2 focus:ring-vit-600 focus:outline-none"
              >
                {activeSubcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dynamic Mess Details Section */}
          {isMessCategory && (
            <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                <Utensils className="w-4 h-4 text-amber-700" />
                <span>Mess & Dining Details</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Select Mess <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={messName}
                    onChange={(e) => setMessName(e.target.value)}
                    required
                    className="w-full text-xs rounded-xl border-amber-300 border p-3 bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Sakthi Mess">Sakthi Mess</option>
                    <option value="Zenith Mess">Zenith Mess</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Food Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value)}
                    required
                    className="w-full text-xs rounded-xl border-amber-300 border p-3 bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Special">Special</option>
                    <option value="Food Park">Food Park</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Complaint Title / Summary <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ceiling fan speed regulator broken; loud vibration in speed 4"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              placeholder="Explain exactly what is malfunctioning, when it started, and any symptoms (e.g. sparking, water overflow, error messages)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            />
          </div>

          {/* Location & Room */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hostel Block <span className="text-rose-500">*</span>
              </label>
              <select
                value={hostelBlock}
                onChange={(e) => setHostelBlock(e.target.value)}
                required
                className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 focus:ring-2 focus:ring-vit-600 focus:outline-none"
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Room Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 304"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 font-mono focus:ring-2 focus:ring-vit-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Priority Level with visual cards */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Complaint Urgency / Priority <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  id: 'LOW',
                  label: 'Low',
                  sla: 'SLA < 48 Hours',
                  desc: 'Aesthetic / Minor',
                  icon: ArrowDown,
                  activeColor: 'border-slate-400 bg-slate-50 text-slate-900 ring-2 ring-slate-400/20',
                },
                {
                  id: 'MEDIUM',
                  label: 'Medium',
                  sla: 'SLA < 24 Hours',
                  desc: 'Standard Repair',
                  icon: AlertTriangle,
                  activeColor: 'border-sky-400 bg-sky-50 text-sky-900 ring-2 ring-sky-400/20',
                },
                {
                  id: 'HIGH',
                  label: 'High',
                  sla: 'SLA < 12 Hours',
                  desc: 'Fan / Light / Tap',
                  icon: ArrowUp,
                  activeColor: 'border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-400/20',
                },
                {
                  id: 'CRITICAL',
                  label: 'Critical',
                  sla: 'SLA < 4 Hours',
                  desc: 'Emergency / Spark',
                  icon: Flame,
                  activeColor: 'border-red-500 bg-red-50 text-red-900 ring-2 ring-red-500/20',
                },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = priority === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setPriority(item.id as ComplaintPriority)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? item.activeColor
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs">{item.label}</span>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-[10px] font-mono text-slate-500">{item.sla}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Slot & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Technician Visit Slot
              </label>
              <select
                value={preferredSlot}
                onChange={(e) => setPreferredSlot(e.target.value)}
                className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 focus:ring-2 focus:ring-vit-600 focus:outline-none"
              >
                <option value="Morning (9:00 AM - 12:00 PM)">Morning (9:00 AM - 12:00 PM)</option>
                <option value="Afternoon (2:00 PM - 5:00 PM)">Afternoon (2:00 PM - 5:00 PM)</option>
                <option value="Evening (5:00 PM - 8:00 PM)">Evening (5:00 PM - 8:00 PM)</option>
                <option value="Anytime during working hours">Anytime during working hours</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Contact Phone for Technician Dispatch
              </label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98401 23456"
                className="w-full text-xs rounded-xl border-slate-300 border p-3 bg-white text-slate-900 font-mono focus:ring-2 focus:ring-vit-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Photo / Evidence Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Upload Photo / Evidence (Optional)
            </label>
            {previewUrl ? (
              <div className="relative inline-block border rounded-2xl overflow-hidden shadow-sm">
                <img src={previewUrl} alt="Preview" className="h-36 w-auto object-cover" />
                <button
                  type="button"
                  onClick={removeFile}
                  className="absolute top-2 right-2 p-1 bg-slate-900/70 hover:bg-slate-900 text-white rounded-full transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-300 hover:border-vit-500 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <Upload className="w-7 h-7 text-slate-400 mb-2" />
                <span className="text-xs font-semibold text-slate-700">Click to upload photo evidence</span>
                <span className="text-[10px] text-slate-400 mt-1">PNG, JPG, WEBP or PDF up to 10MB</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Form Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <Link
              to="/student/complaints"
              className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </Link>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleFormSubmit(true)}
                disabled={submittingDraft || loading}
                className="px-5 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                {submittingDraft ? 'Saving...' : 'Save Draft'}
              </button>

              <button
                type="submit"
                disabled={loading || submittingDraft}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-vit-900 hover:bg-vit-800 rounded-xl transition-colors shadow-md disabled:opacity-50"
              >
                <FileText className="w-4 h-4" />
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
