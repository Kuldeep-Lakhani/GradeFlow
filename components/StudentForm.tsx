import React, { useState, useEffect } from 'react';
import { Student, StudentFormData } from '@/types';
import { toast } from 'sonner';

interface StudentFormProps {
  onSubmit: (data: StudentFormData, isEdit: boolean, id?: string) => Promise<void>;
  editingStudent: Student | null;
  onCancelEdit?: () => void;
}

const StudentForm = ({ onSubmit, editingStudent, onCancelEdit }: StudentFormProps) => {
  const [formData, setFormData] = useState<StudentFormData>({
    name: '',
    email: '',
    age: '',
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string; age?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync editingStudent into form inputs
  useEffect(() => {
    if (editingStudent) {
      setFormData({
        name: editingStudent.name,
        email: editingStudent.email,
        age: editingStudent.age,
      });
    } else {
      setFormData({ name: '', email: '', age: '' });
    }
    setErrors({});
  }, [editingStudent]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'age' ? (value === '' ? '' : Number(value)) : value,
    }));
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { name, email, age } = formData;
    const newErrors: { name?: string; email?: string; age?: string } = {};

    // Proper validations
    if (!name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long';
    }

    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      newErrors.email = 'Email address is required';
    } else {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(emailTrimmed)) {
        newErrors.email = 'Please enter a valid email address (e.g. name@domain.com)';
      }
    }

    if (age === '' || age === undefined || age === null) {
      newErrors.age = 'Age is required';
    } else {
      const ageNum = Number(age);
      if (isNaN(ageNum)) {
        newErrors.age = 'Age must be a valid number';
      } else if (!Number.isInteger(ageNum)) {
        newErrors.age = 'Age must be a whole number (no decimals)';
      } else if (ageNum < 3 || ageNum > 120) {
        newErrors.age = 'Age must be between 3 and 120';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await onSubmit(formData, !!editingStudent, editingStudent?._id);
      toast.success(
        editingStudent
          ? 'Student updated successfully!'
          : 'Student registered successfully!'
      );
      if (!editingStudent) {
        setFormData({ name: '', email: '', age: '' });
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
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

      <h2 className="text-xl font-bold text-white mb-6 tracking-wide flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
        {editingStudent ? 'Edit Student Details' : 'Register New Student'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="John Doe"
            className={`w-full bg-slate-950/80 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.name
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
            }`}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-400 mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="john.doe@example.com"
            className={`w-full bg-slate-950/80 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.email
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="age" className="block text-sm font-medium text-slate-400 mb-1.5">
            Age
          </label>
          <input
            type="number"
            id="age"
            name="age"
            value={formData.age}
            onChange={handleChange}
            placeholder="21"
            className={`w-full bg-slate-950/80 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.age
                ? 'border-rose-500/85 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-800 focus:border-indigo-500 focus:ring-indigo-500/20'
            }`}
          />
          {errors.age && (
            <p className="mt-1.5 text-xs font-semibold text-rose-400 tracking-wide flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {errors.age}
            </p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/15 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-indigo-500/25 active:scale-[0.98] cursor-pointer"
          >
            {isSubmitting ? 'Processing...' : editingStudent ? 'Update Student' : 'Add Student'}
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

export default StudentForm;
