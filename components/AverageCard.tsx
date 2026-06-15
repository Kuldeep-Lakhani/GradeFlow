import React from 'react';
import { Student, MarksPopulated } from '@/types';
import calculateAverage from '@/utils/calculateAverage';

interface AverageCardProps {
  student: Student;
  studentMarks: MarksPopulated[];
}

const AverageCard = ({ student, studentMarks }: AverageCardProps) => {
  // Extract number marks
  const markValues = studentMarks.map((m) => m.marks);
  const average = calculateAverage(markValues);
  const total = markValues.reduce((sum, val) => sum + val, 0);
  const totalSubjects = studentMarks.length;

  // Grade color helper
  const getBadgeColor = (val: number) => {
    if (val >= 80) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (val >= 60) return 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10';
    if (val >= 40) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  // Grade progress bar helper
  const getProgressBarColor = (val: number) => {
    if (val >= 80) return 'from-emerald-500 to-teal-400';
    if (val >= 60) return 'from-indigo-500 to-violet-500';
    if (val >= 40) return 'from-amber-500 to-yellow-400';
    return 'from-rose-500 to-pink-500';
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-700/80 hover:translate-y-[-2px] flex flex-col justify-between">
      {/* Glow dot in the background */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-purple-500/0 rounded-full blur-2xl pointer-events-none"></div>

      <div>
        <div className="flex justify-between items-start gap-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-white tracking-wide truncate max-w-[180px]">
              {student.name}
            </h3>
            <p className="text-xs text-slate-400 truncate max-w-[180px]">{student.email}</p>
          </div>
          <span
            className={`px-3 py-1.5 rounded-xl text-sm font-bold border ${getBadgeColor(
              average
            )}`}
          >
            {average.toFixed(1)}%
          </span>
        </div>

        {/* Subjects breakdown */}
        <div className="space-y-3 mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Subject Grades
          </p>
          {totalSubjects === 0 ? (
            <p className="text-sm text-slate-500 italic py-2">No grades recorded.</p>
          ) : (
            <div className="space-y-2 max-h-[140px] overflow-y-auto scrollbar-hide pr-1">
              {studentMarks.map((m) => {
                const subName = m.subjectId?.subjectName || 'Unknown';
                return (
                  <div key={m._id} className="text-sm">
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="truncate max-w-[140px]">{subName}</span>
                      <span className="font-semibold text-white">{m.marks}</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${getProgressBarColor(
                          m.marks
                        )}`}
                        style={{ width: `${m.marks}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-slate-800/80 mt-5 pt-4 flex justify-between items-center text-xs">
        <div className="text-slate-400">
          Total Marks: <span className="font-semibold text-slate-200">{total}</span>
        </div>
        <div className="text-slate-400">
          Subjects: <span className="font-semibold text-slate-200">{totalSubjects}</span>
        </div>
      </div>
    </div>
  );
};

export default AverageCard;
