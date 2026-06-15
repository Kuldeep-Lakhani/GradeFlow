'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Student, Subject, MarksPopulated, MarksFormData } from '@/types';
import MarksForm from '@/components/MarksForm';
import MarksTable from '@/components/MarksTable';
import Loader from '@/components/Loader';
import ConfirmationModal from '@/components/ConfirmationModal';
import { toast } from 'sonner';

const MarksPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [marks, setMarks] = useState<MarksPopulated[]>([]);

  // Modals for editing and deleting
  const [editingMarks, setEditingMarks] = useState<MarksPopulated | null>(null);
  const [markToDelete, setMarkToDelete] = useState<MarksPopulated | null>(null);

  // Modal for adding
  const [isAddMarksOpen, setIsAddMarksOpen] = useState(false);

  // Search & Navigation States
  const [marksSearch, setMarksSearch] = useState('');
  const [marksPage, setMarksPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 10;

  const fetchData = async () => {
    try {
      setLoading(true);

      const [studentsRes, subjectsRes, marksRes] = await Promise.all([
        api.get('/students'),
        api.get('/subjects'),
        api.get('/marks'),
      ]);

      if (studentsRes.data.success) {
        setStudents(studentsRes.data.data);
      }
      if (subjectsRes.data.success) {
        setSubjects(subjectsRes.data.data);
      }
      if (marksRes.data.success) {
        setMarks(marksRes.data.data);
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || err.message || 'Failed to fetch grading details'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Marks Form Submit Handler
  const handleMarksSubmit = async (data: MarksFormData, isEdit: boolean, id?: string) => {
    if (isEdit && id) {
      const response = await api.put('/marks', { id, ...data });
      if (response.data.success) {
        setMarks((prev) =>
          prev.map((item) => (item._id === id ? response.data.data : item))
        );
        setEditingMarks(null);
      }
    } else {
      const response = await api.post('/marks', data);
      if (response.data.success) {
        setMarks((prev) => [response.data.data, ...prev]);
      }
    }
  };

  // Marks DELETE Confirmed Handler
  const confirmMarksDelete = async () => {
    if (!markToDelete) return;
    try {
      const id = markToDelete._id;
      const response = await api.delete(`/marks?id=${id}`);
      if (response.data.success) {
        setMarks((prev) => prev.filter((item) => item._id !== id));
        toast.success('Marks entry deleted successfully');
        
        // Adjust page calculation after delete
        const totalAfterDelete = marks.length - 1;
        const maxPages = Math.max(1, Math.ceil(totalAfterDelete / itemsPerPage));
        if (marksPage > maxPages) {
          setMarksPage(maxPages);
        }

        if (editingMarks?._id === id) {
          setEditingMarks(null);
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete marks entry');
    } finally {
      setMarkToDelete(null);
    }
  };

  // Search logic
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMarksSearch(e.target.value);
    setMarksPage(1);
  };

  const filteredMarks = marks.filter((m) => {
    const q = marksSearch.toLowerCase().trim();
    const studentName = m.studentId?.name || '';
    const studentEmail = m.studentId?.email || '';
    const subjectName = m.subjectId?.subjectName || '';
    return (
      studentName.toLowerCase().includes(q) ||
      studentEmail.toLowerCase().includes(q) ||
      subjectName.toLowerCase().includes(q)
    );
  });

  // Pagination Variables
  const totalPages = Math.max(1, Math.ceil(filteredMarks.length / itemsPerPage));
  const startIdx = (marksPage - 1) * itemsPerPage;
  const endIdx = Math.min(startIdx + itemsPerPage, filteredMarks.length);
  const paginatedMarks = filteredMarks.slice(startIdx, endIdx);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="space-y-8">
      {/* Page Header with Right Button */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white font-display">
            Manage Grades & Marks
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Log subject scores for students and inspect academic listings in the system.
          </p>
        </div>
        <div className="shrink-0">
          <button
            onClick={() => setIsAddMarksOpen(true)}
            className="bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 text-white font-medium py-2.5 px-4.5 rounded-xl text-sm transition-all duration-200 active:scale-[0.98] shadow-lg shadow-violet-500/10 hover:shadow-violet-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            Add Marks
          </button>
        </div>
      </div>

      {/* Main Data Table Panel */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Search and Metadata Controls */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#090D1A]/50 p-4 border border-slate-800/60 rounded-xl">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search by student name, email, or subject..."
              value={marksSearch}
              onChange={handleSearchChange}
              className="w-full bg-slate-950/80 border border-slate-800/80 focus:border-fuchsia-500/80 rounded-xl pl-9.5 pr-4 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/10 transition-all duration-200"
            />
          </div>
          <div className="text-xs text-slate-500 uppercase tracking-wide shrink-0">
            Total Grades: {filteredMarks.length}
          </div>
        </div>

        {/* Paginated Marks Table */}
        <div>
          <MarksTable
            marks={paginatedMarks}
            onEdit={(m) => setEditingMarks(m)}
            onDelete={(m) => setMarkToDelete(m)}
          />
        </div>

        {/* Pagination controls */}
        {filteredMarks.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-800/80 pt-4 gap-4 text-sm text-slate-400">
            <div>
              Showing <span className="font-semibold text-slate-200">{startIdx + 1}</span> to{' '}
              <span className="font-semibold text-slate-200">{endIdx}</span> of{' '}
              <span className="font-semibold text-slate-200">{filteredMarks.length}</span> entries
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setMarksPage((p) => Math.max(1, p - 1))}
                disabled={marksPage === 1}
                className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
              >
                Previous
              </button>
              
              <div className="flex items-center px-2 text-xs font-medium text-slate-400">
                Page {marksPage} of {totalPages}
              </div>

              <button
                onClick={() => setMarksPage((p) => Math.min(totalPages, p + 1))}
                disabled={marksPage === totalPages}
                className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Marks Modal Overlay */}
      {isAddMarksOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 transition-all duration-300 animate-fade-in">
          <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            {students.length === 0 || subjects.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-center text-slate-500 space-y-4 relative">
                {/* Visual top line */}
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-violet-500 to-pink-500 rounded-t-2xl"></div>
                <p className="text-sm font-semibold text-slate-400">Registration Required</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  You must register at least one student and add one subject before entering grades.
                </p>
                <button
                  onClick={() => setIsAddMarksOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 px-4 rounded-xl text-sm transition-all duration-200"
                >
                  Close
                </button>
              </div>
            ) : (
              <MarksForm
                students={students}
                subjects={subjects}
                onSubmit={async (data, isEdit, id) => {
                  await handleMarksSubmit(data, isEdit, id);
                  setIsAddMarksOpen(false);
                }}
                editingMarks={null}
                onCancelEdit={() => setIsAddMarksOpen(false)}
              />
            )}
          </div>
        </div>
      )}

      {/* Marks Edit Modal Overlay */}
      {editingMarks && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 transition-all duration-300 animate-fade-in">
          <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            <MarksForm
              students={students}
              subjects={subjects}
              onSubmit={handleMarksSubmit}
              editingMarks={editingMarks}
              onCancelEdit={() => setEditingMarks(null)}
            />
          </div>
        </div>
      )}

      {/* Marks Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!markToDelete}
        title="Confirm Marks Deletion"
        message={
          markToDelete
            ? `Are you sure you want to delete the grades recorded for ${
                markToDelete.studentId?.name || 'Unknown Student'
              } in ${markToDelete.subjectId?.subjectName || 'Unknown Subject'}?`
            : ''
        }
        onConfirm={confirmMarksDelete}
        onCancel={() => setMarkToDelete(null)}
      />
    </div>
  );
};

export default MarksPage;
