import React, { useState, useEffect } from 'react';
import { Course, CourseLevel } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Modal } from '../components/common/Modal';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  Search,
  Users,
  Clock,
  Layers,
} from 'lucide-react';

interface CourseManagementPageProps {
  onNavigate: (page: string, param?: string) => void;
  onRefreshCourses: () => void;
}

export const CourseManagementPage: React.FC<CourseManagementPageProps> = ({
  onNavigate,
  onRefreshCourses,
}) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Full Stack');
  const [level, setLevel] = useState<CourseLevel>('Intermediate');
  const [durationWeeks, setDurationWeeks] = useState(12);
  const [durationHoursTotal, setDurationHoursTotal] = useState(96);
  const [feeINR, setFeeINR] = useState(29999);
  const [totalSeats, setTotalSeats] = useState(25);
  const [image, setImage] = useState('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80');
  const [instructorName, setInstructorName] = useState('Karthik Narayanan');
  const [instructorRole, setInstructorRole] = useState('Staff Architect');
  const [instructorBio, setInstructorBio] = useState('14+ years building high-throughput distributed systems in Bengaluru.');
  const [skillsText, setSkillsText] = useState('React, TypeScript, Node.js, System Design');

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      // Coordinators fetch all courses including unpublished
      const res = await api.getCourses();
      setCourses(res.courses);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'coordinator' || user?.role === 'owner') {
      fetchCourses();
    } else {
      setLoading(false);
    }
  }, [user]);

  const openAddModal = () => {
    setTitle('');
    setShortDescription('');
    setDescription('');
    setCategory('Full Stack');
    setLevel('Intermediate');
    setDurationWeeks(12);
    setDurationHoursTotal(96);
    setFeeINR(29999);
    setTotalSeats(25);
    setImage('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80');
    setInstructorName('Karthik Narayanan');
    setInstructorRole('Staff Architect');
    setInstructorBio('14+ years building high-throughput distributed systems in Bengaluru.');
    setSkillsText('React, TypeScript, Node.js, System Design');
    setIsAddModalOpen(true);
  };

  const openEditModal = (c: Course) => {
    setSelectedCourse(c);
    setTitle(c.title);
    setShortDescription(c.shortDescription);
    setDescription(c.description);
    setCategory(c.category);
    setLevel(c.level);
    setDurationWeeks(c.durationWeeks);
    setDurationHoursTotal(c.durationHoursTotal);
    setFeeINR(c.feeINR);
    setTotalSeats(c.totalSeats);
    setImage(c.image);
    setInstructorName(c.instructorName);
    setInstructorRole(c.instructorRole);
    setInstructorBio(c.instructorBio);
    setSkillsText(c.skillsGained.join(', '));
    setIsEditModalOpen(true);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const skillsGained = skillsText.split(',').map(s => s.trim()).filter(Boolean);
      await api.createCourse({
        title,
        shortDescription,
        description,
        category,
        level,
        durationWeeks,
        durationHoursTotal,
        feeINR,
        totalSeats,
        image,
        instructorName,
        instructorRole,
        instructorBio,
        skillsGained,
        isPublished: true,
      });
      setIsAddModalOpen(false);
      await fetchCourses();
      onRefreshCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to create course');
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      const skillsGained = skillsText.split(',').map(s => s.trim()).filter(Boolean);
      await api.updateCourse(selectedCourse.id, {
        title,
        shortDescription,
        description,
        category,
        level,
        durationWeeks,
        durationHoursTotal,
        feeINR,
        totalSeats,
        image,
        instructorName,
        instructorRole,
        instructorBio,
        skillsGained,
      });
      setIsEditModalOpen(false);
      await fetchCourses();
      onRefreshCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to update course');
    }
  };

  const handleTogglePublish = async (courseId: string) => {
    try {
      await api.togglePublishCourse(courseId);
      await fetchCourses();
      onRefreshCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to toggle publication');
    }
  };

  const handleDeleteCourse = async () => {
    if (!selectedCourse) return;
    try {
      await api.deleteCourse(selectedCourse.id);
      setIsDeleteModalOpen(false);
      await fetchCourses();
      onRefreshCourses();
    } catch (err: any) {
      alert(err.message || 'Failed to delete course');
    }
  };

  const filteredCourses = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase()) ||
    c.instructorName.toLowerCase().includes(search.toLowerCase())
  );

  if (user?.role !== 'coordinator' && user?.role !== 'owner') {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-1">Staff Authentication Required</h2>
        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Course catalog management is restricted to authorized coordinators and academy owners.
        </p>
        <button
          onClick={() => onNavigate('login')}
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
        >
          Sign In to Staff Portal
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Course Administration
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Course Management & Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Add new upskilling cohorts, modify module syllabi, configure seats, and manage publication.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Course</span>
        </button>
      </div>

      {/* Search and Quick Metric */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search programs by name or category..."
            className="w-full pl-10 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
        </div>

        <div className="text-xs font-medium text-slate-500 self-end sm:self-auto">
          Displaying <strong>{filteredCourses.length}</strong> of {courses.length} courses
        </div>
      </div>

      {/* Courses Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Course Title & Category</th>
                <th className="px-6 py-3.5">Level & Duration</th>
                <th className="px-6 py-3.5">Fee (INR)</th>
                <th className="px-6 py-3.5">Capacity</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCourses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={c.image}
                        alt=""
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200"
                      />
                      <div>
                        <div className="font-bold text-slate-900 line-clamp-1 max-w-xs">{c.title}</div>
                        <div className="text-[11px] text-brand-600 font-semibold">{c.category}</div>
                        <div className="text-[10px] text-slate-400">Faculty: {c.instructorName}</div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800">{c.level}</div>
                    <div className="text-slate-500">{c.durationWeeks} Weeks ({c.durationHoursTotal} hrs)</div>
                  </td>

                  <td className="px-6 py-4 font-bold text-slate-900">
                    ₹{c.feeINR.toLocaleString('en-IN')}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 font-semibold text-slate-700">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.availableSeats} / {c.totalSeats} seats</span>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleTogglePublish(c.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                        c.isPublished
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      title="Click to toggle publish status"
                    >
                      {c.isPublished ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      <span>{c.isPublished ? 'Published' : 'Draft / Hidden'}</span>
                    </button>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(c)}
                        className="p-1.5 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit Course"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedCourse(c);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Course Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Bengaluru Upskilling Program"
        maxWidth="xl"
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Cloud Systems with Go & Docker"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                <option value="Full Stack">Full Stack</option>
                <option value="Data & AI">Data & AI</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="Product & Design">Product & Design</option>
                <option value="Cyber Security">Cyber Security</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Level *</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CourseLevel)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration (Weeks)</label>
              <input
                type="number"
                min={2}
                max={52}
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Hours</label>
              <input
                type="number"
                value={durationHoursTotal}
                onChange={(e) => setDurationHoursTotal(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fee (INR ₹)</label>
              <input
                type="number"
                value={feeINR}
                onChange={(e) => setFeeINR(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Short Description *</label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="1-2 sentences summarizing outcomes..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Instructor Name</label>
              <input
                type="text"
                value={instructorName}
                onChange={(e) => setInstructorName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Available Seats</label>
              <input
                type="number"
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Skills Gained (comma-separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-brand-700"
            >
              Create Course
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Course Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit: ${selectedCourse?.title}`}
        maxWidth="xl"
      >
        <form onSubmit={handleUpdateCourse} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Course Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                <option value="Full Stack">Full Stack</option>
                <option value="Data & AI">Data & AI</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="Product & Design">Product & Design</option>
                <option value="Cyber Security">Cyber Security</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as CourseLevel)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fee (INR ₹)</label>
              <input
                type="number"
                value={feeINR}
                onChange={(e) => setFeeINR(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Total Seats</label>
              <input
                type="number"
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Short Description</label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-brand-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Course Deletion"
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete{' '}
            <strong className="text-slate-900">{selectedCourse?.title}</strong>? This action will remove it from the public listing.
          </p>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteCourse}
              className="px-5 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold shadow-sm hover:bg-rose-700"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
