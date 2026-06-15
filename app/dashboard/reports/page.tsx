'use client';

import React, { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { Student, Subject, MarksPopulated } from '@/types';
import AverageCard from '@/components/AverageCard';
import Loader from '@/components/Loader';
import calculateAverage from '@/utils/calculateAverage';
import Link from 'next/link';
import { toast } from 'sonner';

const ReportsPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<MarksPopulated[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'high' | 'low' | 'name'>('high');
  const [filterClass, setFilterClass] = useState<'all' | 'top' | 'mid' | 'low'>('all');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentsRes, marksRes] = await Promise.all([
        api.get('/students'),
        api.get('/marks'),
      ]);

      if (studentsRes.data.success) {
        setStudents(studentsRes.data.data);
      }
      if (marksRes.data.success) {
        setMarks(marksRes.data.data);
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || err.message || 'Failed to sync reports data'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (loading) {
    return <Loader />;
  }

  const getStudentMarks = (studentId: string) => {
    return marks.filter((mark) => {
      const id =
        typeof mark.studentId === 'string'
          ? mark.studentId
          : mark.studentId?._id;
      return id === studentId;
    });
  };

  // Pre-calculate student average grades to facilitate sorting and filtering
  const studentReports = students.map((student) => {
    const studentMarks = getStudentMarks(student._id);
    const markValues = studentMarks.map((m) => m.marks);
    const average = calculateAverage(markValues);
    return {
      student,
      studentMarks,
      average,
    };
  });

  // Filter reports
  const filteredReports = studentReports.filter((report) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      report.student.name.toLowerCase().includes(q) ||
      report.student.email.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (filterClass === 'top') return report.average >= 80;
    if (filterClass === 'mid') return report.average >= 50 && report.average < 80;
    if (filterClass === 'low') return report.average < 50;
    return true;
  });

  // Sort reports
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === 'high') return b.average - a.average;
    if (sortBy === 'low') return a.average - b.average;
    if (sortBy === 'name') return a.student.name.localeCompare(b.student.name);
    return 0;
  });

  return (
    <div className="space-y-8 transition-opacity duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link
              href="/dashboard"
              className="text-slate-500 hover:text-slate-300 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-white font-display">
            Student Performance Reports
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Browse, search, sort, and filter individual student report cards.
          </p>
        </div>
      </div>

      {/* Filter and Sorting Controls */}
      <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row gap-5 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800/80 focus:border-indigo-500/80 rounded-xl pl-9.5 pr-4 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all duration-200"
          />
        </div>

        {/* Filter Categories and Sorting */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Classification custom dropdown */}
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all cursor-pointer flex items-center justify-between gap-2 min-w-[140px]"
            >
              <span>
                {filterClass === 'all' && 'All Performance'}
                {filterClass === 'top' && 'Top (80%+)'}
                {filterClass === 'mid' && 'Avg (50-79%)'}
                {filterClass === 'low' && 'Low (<50%)'}
              </span>
              <svg
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                  isFilterOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isFilterOpen && (
              <div className="absolute left-0 z-50 mt-1.5 w-40 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl py-1 backdrop-blur-md max-w-[150px]">
                <button
                  type="button"
                  onClick={() => {
                    setFilterClass('all');
                    setIsFilterOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    filterClass === 'all' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  All Performance
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterClass('top');
                    setIsFilterOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    filterClass === 'top' ? 'bg-emerald-500/10 text-emerald-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  Top (80%+)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterClass('mid');
                    setIsFilterOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    filterClass === 'mid' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  Avg (50-79%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterClass('low');
                    setIsFilterOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    filterClass === 'low' ? 'bg-rose-500/10 text-rose-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  Low (&lt;50%)
                </button>
              </div>
            )}
          </div>

          {/* Sort Selection Custom Dropdown */}
          <div className="relative" ref={sortRef}>
            <button
              type="button"
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all cursor-pointer flex items-center justify-between gap-2 min-w-[140px]"
            >
              <span>
                {sortBy === 'high' && 'Highest Grade'}
                {sortBy === 'low' && 'Lowest Grade'}
                {sortBy === 'name' && 'Name (A-Z)'}
              </span>
              <svg
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                  isSortOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isSortOpen && (
              <div className="absolute right-0 z-50 mt-1.5 w-40 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl py-1 backdrop-blur-md max-w-[140px]">
                <button
                  type="button"
                  onClick={() => {
                    setSortBy('high');
                    setIsSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    sortBy === 'high' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  Highest Grade
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSortBy('low');
                    setIsSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    sortBy === 'low' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  Lowest Grade
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSortBy('name');
                    setIsSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-slate-900 transition-colors duration-150 text-xs cursor-pointer ${
                    sortBy === 'name' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-300'
                  }`}
                >
                  Name (A-Z)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      {sortedReports.length === 0 ? (
        <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-16 text-center text-slate-500">
          <p className="text-base font-semibold text-slate-400">No Student Records Match Filters</p>
          <p className="text-xs text-slate-500 mt-1">Try adjusting the search query or classification categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedReports.map(({ student, studentMarks }) => (
            <AverageCard
              key={student._id}
              student={student}
              studentMarks={studentMarks}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
