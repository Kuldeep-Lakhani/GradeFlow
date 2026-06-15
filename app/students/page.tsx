'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Student, Subject, StudentFormData, SubjectFormData } from '@/types';
import StudentForm from '@/components/StudentForm';
import SubjectForm from '@/components/SubjectForm';
import StudentTable from '@/components/StudentTable';
import SubjectTable from '@/components/SubjectTable';
import Loader from '@/components/Loader';
import ConfirmationModal from '@/components/ConfirmationModal';
import { toast } from 'sonner';

const StudentsPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  
  // Modals for editing and deleting
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);

  // Modals for adding
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);

  // Search & Navigation States
  const [activeTab, setActiveTab] = useState<'students' | 'subjects'>('students');
  const [studentSearch, setStudentSearch] = useState('');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [studentPage, setStudentPage] = useState(1);
  const [subjectPage, setSubjectPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 10;

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, subjectsRes] = await Promise.all([
        api.get('/students'),
        api.get('/subjects'),
      ]);

      if (studentsRes.data.success) {
        setStudents(studentsRes.data.data);
      }
      if (subjectsRes.data.success) {
        setSubjects(subjectsRes.data.data);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to fetch database content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'students' || tabParam === 'subjects') {
        setActiveTab(tabParam);
      }
    }
  }, []);

  // Student CRUD Submit Handler
  const handleStudentSubmit = async (data: StudentFormData, isEdit: boolean, id?: string) => {
    if (isEdit && id) {
      const response = await api.put('/students', { id, ...data });
      if (response.data.success) {
        setStudents((prev) =>
          prev.map((student) => (student._id === id ? response.data.data : student))
        );
        setEditingStudent(null);
      }
    } else {
      const response = await api.post('/students', data);
      if (response.data.success) {
        setStudents((prev) => [response.data.data, ...prev]);
      }
    }
  };

  // Student DELETE Handler
  const confirmStudentDelete = async () => {
    if (!studentToDelete) return;
    try {
      const id = studentToDelete._id;
      const response = await api.delete(`/students?id=${id}`);
      if (response.data.success) {
        setStudents((prev) => prev.filter((student) => student._id !== id));
        toast.success(`Student ${studentToDelete.name} deleted successfully`);
        // Reset page if it exceeds limits
        const totalAfterDelete = students.length - 1;
        const maxPages = Math.max(1, Math.ceil(totalAfterDelete / itemsPerPage));
        if (studentPage > maxPages) {
          setStudentPage(maxPages);
        }
        if (editingStudent?._id === id) {
          setEditingStudent(null);
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete student');
    } finally {
      setStudentToDelete(null);
    }
  };

  // Subject CRUD Submit Handler
  const handleSubjectSubmit = async (data: SubjectFormData, isEdit: boolean, id?: string) => {
    if (isEdit && id) {
      const response = await api.put('/subjects', { id, ...data });
      if (response.data.success) {
        setSubjects((prev) =>
          prev.map((subject) => (subject._id === id ? response.data.data : subject))
        );
        setEditingSubject(null);
      }
    } else {
      const response = await api.post('/subjects', data);
      if (response.data.success) {
        setSubjects((prev) => [...prev, response.data.data]);
      }
    }
  };

  // Subject DELETE Handler
  const confirmSubjectDelete = async () => {
    if (!subjectToDelete) return;
    try {
      const id = subjectToDelete._id;
      const response = await api.delete(`/subjects?id=${id}`);
      if (response.data.success) {
        setSubjects((prev) => prev.filter((subject) => subject._id !== id));
        toast.success(`Subject ${subjectToDelete.subjectName} deleted successfully`);
        const totalAfterDelete = subjects.length - 1;
        const maxPages = Math.max(1, Math.ceil(totalAfterDelete / itemsPerPage));
        if (subjectPage > maxPages) {
          setSubjectPage(maxPages);
        }
        if (editingSubject?._id === id) {
          setEditingSubject(null);
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete subject');
    } finally {
      setSubjectToDelete(null);
    }
  };

  // Search Logic
  const handleStudentSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStudentSearch(e.target.value);
    setStudentPage(1);
  };

  const handleSubjectSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubjectSearch(e.target.value);
    setSubjectPage(1);
  };

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.toLowerCase().trim();
    return s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
  });

  const filteredSubjects = subjects.filter((s) => {
    const q = subjectSearch.toLowerCase().trim();
    return s.subjectName.toLowerCase().includes(q);
  });

  // Pagination Variables
  const studentTotalPages = Math.max(1, Math.ceil(filteredStudents.length / itemsPerPage));
  const studentStartIdx = (studentPage - 1) * itemsPerPage;
  const studentEndIdx = Math.min(studentStartIdx + itemsPerPage, filteredStudents.length);
  const paginatedStudents = filteredStudents.slice(studentStartIdx, studentEndIdx);

  const subjectTotalPages = Math.max(1, Math.ceil(filteredSubjects.length / itemsPerPage));
  const subjectStartIdx = (subjectPage - 1) * itemsPerPage;
  const subjectEndIdx = Math.min(subjectStartIdx + itemsPerPage, filteredSubjects.length);
  const paginatedSubjects = filteredSubjects.slice(subjectStartIdx, subjectEndIdx);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="space-y-8">
      {/* Title & Action Buttons Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white font-display">
            Manage Students & Subjects
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Register new student profiles, setup course subjects, and manage academic resources.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsAddStudentOpen(true)}
            className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-medium py-2.5 px-4.5 rounded-xl text-sm transition-all duration-200 active:scale-[0.98] shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            Add Student
          </button>
          <button
            onClick={() => setIsAddSubjectOpen(true)}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium py-2.5 px-4.5 rounded-xl text-sm transition-all duration-200 active:scale-[0.98] shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            Add Subject
          </button>
        </div>
      </div>

      {/* Tabs and Data Table Panel */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Tab Selection Navigation Bar */}
        <div className="flex border-b border-slate-800/80 gap-1.5">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all duration-200 cursor-pointer ${
              activeTab === 'students'
                ? 'border-indigo-500 text-indigo-400 font-bold bg-indigo-500/5 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/20'
            }`}
          >
            Students ({filteredStudents.length})
          </button>
          <button
            onClick={() => setActiveTab('subjects')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all duration-200 cursor-pointer ${
              activeTab === 'subjects'
                ? 'border-emerald-500 text-emerald-400 font-bold bg-emerald-500/5 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/20'
            }`}
          >
            Subjects ({filteredSubjects.length})
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#090D1A]/50 p-4 border border-slate-800/60 rounded-xl">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder={activeTab === 'students' ? 'Search student name or email...' : 'Search subject name...'}
              value={activeTab === 'students' ? studentSearch : subjectSearch}
              onChange={activeTab === 'students' ? handleStudentSearch : handleSubjectSearch}
              className="w-full bg-slate-950/80 border border-slate-800/80 focus:border-indigo-500/80 rounded-xl pl-9.5 pr-4 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all duration-200"
            />
          </div>
          <div className="text-xs text-slate-500 uppercase tracking-wide shrink-0">
            {activeTab === 'students'
              ? `Total Results: ${filteredStudents.length}`
              : `Total Results: ${filteredSubjects.length}`}
          </div>
        </div>

        {/* Selected Tab Table rendering */}
        <div>
          {activeTab === 'students' ? (
            <StudentTable
              students={paginatedStudents}
              onEdit={(s) => setEditingStudent(s)}
              onDelete={(s) => setStudentToDelete(s)}
            />
          ) : (
            <SubjectTable
              subjects={paginatedSubjects}
              onEdit={(sub) => setEditingSubject(sub)}
              onDelete={(sub) => setSubjectToDelete(sub)}
            />
          )}
        </div>

        {/* Pagination controls */}
        {((activeTab === 'students' && filteredStudents.length > 0) ||
          (activeTab === 'subjects' && filteredSubjects.length > 0)) && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-800/80 pt-4 gap-4 text-sm text-slate-400">
            <div>
              Showing{' '}
              <span className="font-semibold text-slate-200">
                {activeTab === 'students' ? studentStartIdx + 1 : subjectStartIdx + 1}
              </span>{' '}
              to{' '}
              <span className="font-semibold text-slate-200">
                {activeTab === 'students' ? studentEndIdx : subjectEndIdx}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-200">
                {activeTab === 'students' ? filteredStudents.length : filteredSubjects.length}
              </span>{' '}
              entries
            </div>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  activeTab === 'students'
                    ? setStudentPage((p) => Math.max(1, p - 1))
                    : setSubjectPage((p) => Math.max(1, p - 1))
                }
                disabled={activeTab === 'students' ? studentPage === 1 : subjectPage === 1}
                className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
              >
                Previous
              </button>
              
              <div className="flex items-center px-2 text-xs font-medium text-slate-400">
                Page {activeTab === 'students' ? studentPage : subjectPage} of{' '}
                {activeTab === 'students' ? studentTotalPages : subjectTotalPages}
              </div>

              <button
                onClick={() =>
                  activeTab === 'students'
                    ? setStudentPage((p) => Math.min(studentTotalPages, p + 1))
                    : setSubjectPage((p) => Math.min(subjectTotalPages, p + 1))
                }
                disabled={
                  activeTab === 'students'
                    ? studentPage === studentTotalPages
                    : subjectPage === subjectTotalPages
                }
                className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {isAddStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 transition-all duration-300 animate-fade-in">
          <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            <StudentForm
              onSubmit={async (data, isEdit, id) => {
                await handleStudentSubmit(data, isEdit, id);
                setIsAddStudentOpen(false);
              }}
              editingStudent={null}
              onCancelEdit={() => setIsAddStudentOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {isAddSubjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 transition-all duration-300 animate-fade-in">
          <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            <SubjectForm
              onSubmit={async (data, isEdit, id) => {
                await handleSubjectSubmit(data, isEdit, id);
                setIsAddSubjectOpen(false);
              }}
              editingSubject={null}
              onCancelEdit={() => setIsAddSubjectOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Student Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 transition-all duration-300 animate-fade-in">
          <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            <StudentForm
              onSubmit={handleStudentSubmit}
              editingStudent={editingStudent}
              onCancelEdit={() => setEditingStudent(null)}
            />
          </div>
        </div>
      )}

      {/* Subject Edit Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 transition-all duration-300 animate-fade-in">
          <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            <SubjectForm
              onSubmit={handleSubjectSubmit}
              editingSubject={editingSubject}
              onCancelEdit={() => setEditingSubject(null)}
            />
          </div>
        </div>
      )}

      {/* Student Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!studentToDelete}
        title="Confirm Student Deletion"
        message={
          studentToDelete
            ? `Are you sure you want to delete ${studentToDelete.name}? All of their registered grades and academic marks will be permanently removed from the system.`
            : ''
        }
        onConfirm={confirmStudentDelete}
        onCancel={() => setStudentToDelete(null)}
      />

      {/* Subject Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!subjectToDelete}
        title="Confirm Subject Deletion"
        message={
          subjectToDelete
            ? `Are you sure you want to delete ${subjectToDelete.subjectName}? This will permanently clear all students' marks registered for this subject.`
            : ''
        }
        onConfirm={confirmSubjectDelete}
        onCancel={() => setSubjectToDelete(null)}
      />
    </div>
  );
};

export default StudentsPage;
