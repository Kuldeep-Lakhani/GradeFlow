import React, { useState, useEffect } from 'react';
import { Subject, SubjectFormData } from '@/types';
import { toast } from 'sonner';

interface SubjectFormProps {
  onSubmit: (data: SubjectFormData, isEdit: boolean, id?: string) => Promise<void>;
  editingSubject: Subject | null;
  onCancelEdit?: () => void;
}

const SubjectForm = ({ onSubmit, editingSubject, onCancelEdit }: SubjectFormProps) => {
  const [formData, setFormData] = useState<SubjectFormData>({
    subjectName: '',
  });
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync editingSubject into form input
  useEffect(() => {
    if (editingSubject) {
      setFormData({
        subjectName: editingSubject.subjectName,
      });
    } else {
      setFormData({ subjectName: '' });
    }
    setError('');
  }, [editingSubject]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) {
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { subjectName } = formData;

    // Basic Validation
    if (!subjectName.trim()) {
      setError('Subject name is required');
      return;
    }

    setError('');

    setIsSubmitting(true);
    try {
      await onSubmit(formData, !!editingSubject, editingSubject?._id);
      toast.success(
        editingSubject
          ? 'Subject updated successfully!'
          : 'Subject added successfully!'
      );
      if (!editingSubject) {
        setFormData({ subjectName: '' });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-700/80">
      {/* Visual glowing top accent */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>

      <h2 className="text-xl font-bold text-white mb-6 tracking-wide flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        {editingSubject ? 'Edit Subject Details' : 'Add New Subject'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="subjectName" className="block text-sm font-medium text-slate-400 mb-1.5">
            Subject Name
          </label>
          <input
            type="text"
            id="subjectName"
            name="subjectName"
            value={formData.subjectName}
            onChange={handleChange}
            placeholder="e.g. React JS, Mathematics"
            className={`w-full bg-slate-950/80 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 transition-all duration-200 ${
              error
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-emerald-500 focus:ring-emerald-500/20'
            }`}
          />
          {error && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-emerald-500/15 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-emerald-500/25 active:scale-[0.98] cursor-pointer"
          >
            {isSubmitting ? 'Processing...' : editingSubject ? 'Update Subject' : 'Add Subject'}
          </button>
          
          {onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2.5 px-4 rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default SubjectForm;
