import React, { useState, useEffect, useRef } from 'react';
import { Student, Subject, Marks, MarksFormData } from '@/types';
import { toast } from 'sonner';

interface MarksFormProps {
  students: Student[];
  subjects: Subject[];
  onSubmit: (data: MarksFormData, isEdit: boolean, id?: string) => Promise<void>;
  editingMarks: Marks | null;
  onCancelEdit?: () => void;
}

const MarksForm = ({ students, subjects, onSubmit, editingMarks, onCancelEdit }: MarksFormProps) => {
  const [formData, setFormData] = useState<MarksFormData>({
    studentId: '',
    subjectId: '',
    marks: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStudentOpen, setIsStudentOpen] = useState(false);
  const [isSubjectOpen, setIsSubjectOpen] = useState(false);
  const [errors, setErrors] = useState<{ studentId?: string; subjectId?: string; marks?: string }>({});

  const studentRef = useRef<HTMLDivElement>(null);
  const subjectRef = useRef<HTMLDivElement>(null);

  // Sync editingMarks into form input
  useEffect(() => {
    if (editingMarks) {
      const studentIdVal =
        typeof editingMarks.studentId === 'string'
          ? editingMarks.studentId
          : editingMarks.studentId._id;
      const subjectIdVal =
        typeof editingMarks.subjectId === 'string'
          ? editingMarks.subjectId
          : editingMarks.subjectId._id;

      setFormData({
        studentId: studentIdVal,
        subjectId: subjectIdVal,
        marks: editingMarks.marks,
      });
    } else {
      setFormData({ studentId: '', subjectId: '', marks: '' });
    }
    setErrors({});
  }, [editingMarks, students, subjects]);

  // Click outside listener to dismiss dropdown overlays
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (studentRef.current && !studentRef.current.contains(event.target as Node)) {
        setIsStudentOpen(false);
      }
      if (subjectRef.current && !subjectRef.current.contains(event.target as Node)) {
        setIsSubjectOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMarksChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setFormData((prev) => ({
      ...prev,
      marks: value === '' ? '' : Number(value),
    }));
    if (errors.marks) {
      setErrors((prev) => ({ ...prev, marks: undefined }));
    }
  };

  const selectStudent = (id: string) => {
    setFormData((prev) => ({ ...prev, studentId: id }));
    setIsStudentOpen(false);
    if (errors.studentId) {
      setErrors((prev) => ({ ...prev, studentId: undefined }));
    }
  };

  const selectSubject = (id: string) => {
    setFormData((prev) => ({ ...prev, subjectId: id }));
    setIsSubjectOpen(false);
    if (errors.subjectId) {
      setErrors((prev) => ({ ...prev, subjectId: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { studentId, subjectId, marks } = formData;
    const newErrors: { studentId?: string; subjectId?: string; marks?: string } = {};

    // Basic Validation
    if (!studentId) {
      newErrors.studentId = 'Please select a student';
    }
    if (!subjectId) {
      newErrors.subjectId = 'Please select a subject';
    }
    if (marks === '' || marks === undefined) {
      newErrors.marks = 'Marks are required';
    } else if (isNaN(Number(marks)) || Number(marks) < 0 || Number(marks) > 100) {
      newErrors.marks = 'Marks must be a number between 0 and 100';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    setIsSubmitting(true);
    try {
      await onSubmit(formData, !!editingMarks, editingMarks?._id);
      toast.success(
        editingMarks
          ? 'Marks updated successfully!'
          : 'Marks registered successfully!'
      );
      if (!editingMarks) {
        setFormData((prev) => ({ ...prev, marks: '' })); // clear marks but retain selected student/subject for rapid inputting
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Find active student and subject details
  const activeStudent = students.find((s) => s._id === formData.studentId);
  const activeSubject = subjects.find((s) => s._id === formData.subjectId);

  return (
    <div className="w-full bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl relative transition-all duration-300 hover:border-slate-700/80">
      {/* Visual glowing top accent */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 rounded-t-2xl"></div>

      <h2 className="text-xl font-bold text-white mb-6 tracking-wide flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 animate-pulse"></span>
        {editingMarks ? 'Edit Student Marks' : 'Enter Student Marks'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off" noValidate>
        {/* Custom Student Select Dropdown */}
        <div className="relative" ref={studentRef}>
          <label className="block text-sm font-medium text-slate-400 mb-1.5">
            Select Student
          </label>
          <button
            type="button"
            onClick={() => !editingMarks && setIsStudentOpen(!isStudentOpen)}
            disabled={!!editingMarks}
            className={`w-full flex items-center justify-between bg-slate-950/80 border rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-left cursor-pointer ${
              errors.studentId
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-fuchsia-500 focus:ring-fuchsia-500/20'
            }`}
          >
            {activeStudent ? (
              <span className="block truncate">
                <span className="font-medium text-sm text-slate-100">{activeStudent.name}</span>{' '}
                <span className="text-xs text-slate-400">({activeStudent.email})</span>
              </span>
            ) : (
              <span className="text-slate-500 text-sm">Choose Student</span>
            )}
            <svg
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                isStudentOpen ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {errors.studentId && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {errors.studentId}
            </p>
          )}

          {isStudentOpen && (
            <div className="absolute z-50 mt-1.5 w-full bg-slate-950 border border-slate-800 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 backdrop-blur-md">
              {students.map((student) => (
                <button
                  key={student._id}
                  type="button"
                  onClick={() => selectStudent(student._id)}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 flex flex-col cursor-pointer ${
                    formData.studentId === student._id ? 'bg-fuchsia-500/10 text-fuchsia-400 font-semibold' : 'text-slate-300'
                  }`}
                >
                  <span className="text-sm font-medium">{student.name}</span>
                  <span className="text-xs text-slate-500">{student.email}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Custom Subject Select Dropdown */}
        <div className="relative" ref={subjectRef}>
          <label className="block text-sm font-medium text-slate-400 mb-1.5">
            Select Subject
          </label>
          <button
            type="button"
            onClick={() => !editingMarks && setIsSubjectOpen(!isSubjectOpen)}
            disabled={!!editingMarks}
            className={`w-full flex items-center justify-between bg-slate-950/80 border rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-left cursor-pointer ${
              errors.subjectId
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-fuchsia-500 focus:ring-fuchsia-500/20'
            }`}
          >
            {activeSubject ? (
              <span className="block truncate text-sm font-medium text-slate-100">{activeSubject.subjectName}</span>
            ) : (
              <span className="text-slate-500 text-sm">Choose Subject</span>
            )}
            <svg
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                isSubjectOpen ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {errors.subjectId && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {errors.subjectId}
            </p>
          )}

          {isSubjectOpen && (
            <div className="absolute z-50 mt-1.5 w-full bg-slate-950 border border-slate-800 rounded-xl shadow-2xl max-h-60 overflow-y-auto py-1 backdrop-blur-md">
              {subjects.map((subject) => (
                <button
                  key={subject._id}
                  type="button"
                  onClick={() => selectSubject(subject._id)}
                  className={`w-full text-left px-4 py-2.5 hover:bg-slate-900 transition-colors duration-150 text-sm truncate cursor-pointer ${
                    formData.subjectId === subject._id ? 'bg-fuchsia-500/10 text-fuchsia-400 font-semibold' : 'text-slate-300'
                  }`}
                >
                  {subject.subjectName}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="marks" className="block text-sm font-medium text-slate-400 mb-1.5">
            Marks (0 - 100)
          </label>
          <input
            type="number"
            id="marks"
            name="marks"
            value={formData.marks}
            onChange={handleMarksChange}
            placeholder="e.g. 85"
            min="0"
            max="100"
            className={`w-full bg-slate-950/80 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.marks
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-fuchsia-500 focus:ring-fuchsia-500/20'
            }`}
          />
          {errors.marks && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {errors.marks}
            </p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-violet-500/15 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-violet-500/25 active:scale-[0.98] cursor-pointer"
          >
            {isSubmitting ? 'Processing...' : editingMarks ? 'Update Marks' : 'Add Marks'}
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

export default MarksForm;
