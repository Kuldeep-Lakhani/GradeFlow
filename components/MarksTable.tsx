import React from 'react';
import { MarksPopulated } from '@/types';

interface MarksTableProps {
  marks: MarksPopulated[];
  onEdit: (marks: MarksPopulated) => void;
  onDelete: (mark: MarksPopulated) => void;
}

const MarksTable = ({ marks, onEdit, onDelete }: MarksTableProps) => {
  if (marks.length === 0) {
    return (
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-8 text-center text-slate-500">
        <svg
          className="mx-auto h-12 w-12 text-slate-600 mb-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <p className="text-lg font-semibold text-slate-400">No Marks Logged Yet</p>
        <p className="text-sm mt-1 text-slate-500">Use the marks entry form to register grades.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Student</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Subject</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Marks</th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {marks.map((mark) => {
              // Ensure student and subject exist (they might be null if populated reference is missing or orphaned)
              const studentName = mark.studentId?.name || 'Unknown Student';
              const email = mark.studentId?.email ? ` (${mark.studentId.email})` : '';
              const subjectName = mark.subjectId?.subjectName || 'Unknown Subject';

              return (
                <tr
                  key={mark._id}
                  className="hover:bg-slate-800/30 transition-all duration-200"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="font-medium text-white">{studentName}</div>
                    <div className="text-xs text-slate-400">{email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                      {subjectName}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span
                      className={`text-base font-bold ${
                        mark.marks >= 80
                          ? 'text-emerald-400'
                          : mark.marks >= 60
                          ? 'text-indigo-400'
                          : mark.marks >= 40
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {mark.marks}
                    </span>
                    <span className="text-xs text-slate-500 font-normal"> / 100</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right space-x-2">
                    <button
                      onClick={() => onEdit(mark)}
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-500/10 text-violet-400 border border-violet-500/20 hover:bg-violet-500 hover:text-white transition-all duration-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(mark)}
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all duration-200"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarksTable;
