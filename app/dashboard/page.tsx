'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Student, Subject, MarksPopulated } from '@/types';
import AverageCard from '@/components/AverageCard';
import Loader from '@/components/Loader';
import calculateAverage from '@/utils/calculateAverage';
import Link from 'next/link';
import { toast } from 'sonner';

const DashboardPage = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [marks, setMarks] = useState<MarksPopulated[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Concurrent data fetching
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
        err.response?.data?.message || err.message || 'Failed to sync dashboard data'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <Loader />;
  }

  // Filter marks list specific to a student ID
  const getStudentMarks = (studentId: string) => {
    return marks.filter((mark) => {
      const id =
        typeof mark.studentId === 'string'
          ? mark.studentId
          : mark.studentId?._id;
      return id === studentId;
    });
  };

  // Aggregation Metrics
  const totalStudents = students.length;
  const totalSubjects = subjects.length;
  const overallAverage = calculateAverage(marks.map((m) => m.marks));

  // Pre-calculate student reports to compute averages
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

  // Top Performers: avg >= 80%, sorted descending, top 3
  const topPerformers = studentReports
    .filter((r) => r.studentMarks.length > 0 && r.average >= 80)
    .sort((a, b) => b.average - a.average)
    .slice(0, 3);

  // Needs Attention: avg < 50%, sorted ascending, top 3
  const needsAttention = studentReports
    .filter((r) => r.studentMarks.length > 0 && r.average < 50)
    .sort((a, b) => a.average - b.average)
    .slice(0, 3);

  return (
    <div className="space-y-8 transition-opacity duration-300">
      {/* Welcome & Context Headers */}
      <div>
        <h1 className="text-3xl font-bold text-white sm:text-4xl font-display">
          Academic Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Visualize individual and class-wide averages, register students, and inspect performance report cards.
        </p>
      </div>

      {/* Aggregate Statistic Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Total Students Card */}
        <Link
          href="/students?tab=students"
          className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-300 cursor-pointer block"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-500"></div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Students</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white tracking-tight font-display">{totalStudents}</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
          </div>
        </Link>

        {/* Total Subjects Card */}
        <Link
          href="/students?tab=subjects"
          className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-300 cursor-pointer block"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Subjects</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white tracking-tight font-display">{totalSubjects}</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
          </div>
        </Link>

        {/* Overall Class Average Card */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-slate-700/80 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-fuchsia-500 to-pink-500"></div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overall Class Average</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white tracking-tight font-display">
              {overallAverage > 0 ? `${overallAverage.toFixed(1)}%` : '0.0%'}
            </span>
            <div className="p-2.5 rounded-xl bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Student Performance Grid */}
      <div className="space-y-8">
        {students.length === 0 ? (
          <div className="bg-slate-900/30 backdrop-blur-md border border-slate-800/80 rounded-2xl p-12 text-center text-slate-500">
            <p className="text-base font-semibold text-slate-400">No Student Records Found</p>
            <p className="text-xs text-slate-500 mt-1">
              Please add students and insert grades under the respective tabs to populate report cards.
            </p>
          </div>
        ) : (
          <>
            {/* Top Performers Grid */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-emerald-400 tracking-wide flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Top Performers (80%+)
              </h2>
              {topPerformers.length === 0 ? (
                <div className="bg-slate-900/20 backdrop-blur-md border border-slate-800/60 rounded-2xl p-8 text-center text-slate-550">
                  <p className="text-sm font-semibold text-slate-400">No Top Performers Found</p>
                  <p className="text-xs text-slate-500 mt-1">No students have achieved an average of 80% or above yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {topPerformers.map(({ student, studentMarks }) => (
                    <AverageCard
                      key={student._id}
                      student={student}
                      studentMarks={studentMarks}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Needs Attention Grid */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-rose-400 tracking-wide flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                Needs Attention (&lt;50%)
              </h2>
              {needsAttention.length === 0 ? (
                <div className="bg-slate-900/20 backdrop-blur-md border border-slate-800/60 rounded-2xl p-8 text-center text-slate-550">
                  <p className="text-sm font-semibold text-slate-400">No Students Need Attention</p>
                  <p className="text-xs text-slate-500 mt-1">All students have average scores above 50%. Keep it up!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {needsAttention.map(({ student, studentMarks }) => (
                    <AverageCard
                      key={student._id}
                      student={student}
                      studentMarks={studentMarks}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Sleek CTA Button to dedicated reports */}
            <div className="flex justify-center pt-4">
              <Link
                href="/dashboard/reports"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm px-6 py-3.5 rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer border border-indigo-400/20"
              >
                <span>View Full Performance Reports</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
