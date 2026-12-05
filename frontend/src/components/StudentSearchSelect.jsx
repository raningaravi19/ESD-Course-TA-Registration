import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, UserCheck, X } from 'lucide-react';

export default function StudentSearchSelect({
  students,
  selectedStudentId,
  onSelect,
  onSearchQueryChange,
  loading = false,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedStudent = useMemo(
    () => students.find((s) => s.studentId === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      return (
        s.rollNumber.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        s.email.toLowerCase().includes(q) ||
        String(s.cgpa).includes(q)
      );
    });
  }, [students, searchText]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchText(val);
    if (onSearchQueryChange) {
      onSearchQueryChange(val);
    }
  };

  const handleChoose = (student) => {
    onSelect(student.studentId);
    setOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onSelect('');
    setSearchText('');
    if (onSearchQueryChange) {
      onSearchQueryChange('');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setOpen((prev) => !prev);
          setTimeout(() => inputRef.current?.focus(), 50);
        }}
        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
          open
            ? 'border-indigo-500 ring-2 ring-indigo-500/20'
            : 'border-slate-300 hover:border-slate-400'
        } ${disabled ? 'cursor-not-allowed bg-slate-100 opacity-70' : 'bg-white'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selectedStudent ? (
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <UserCheck className="h-4 w-4 shrink-0 text-indigo-600" />
            <div className="min-w-0 flex-1 truncate">
              <span className="font-semibold text-slate-900">{selectedStudent.rollNumber}</span>
              <span className="mx-1.5 text-slate-300">·</span>
              <span className="font-medium text-slate-800">
                {selectedStudent.firstName} {selectedStudent.lastName}
              </span>
              <span className="ml-2 hidden text-xs text-slate-500 sm:inline">
                ({selectedStudent.email} · CGPA {Number(selectedStudent.cgpa).toFixed(2)})
              </span>
            </div>
          </div>
        ) : (
          <span className="text-slate-400">
            Search & select a student (roll number, name, email, CGPA)...
          </span>
        )}

        <div className="ml-2 flex items-center gap-1">
          {selectedStudent && !disabled ? (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              onKeyDown={(e) => e.key === 'Enter' && handleClear(e)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear selected student"
            >
              <X className="h-4 w-4" />
            </span>
          ) : null}
          <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open ? (
        <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 bg-slate-50/70 p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={searchText}
                onChange={handleInputChange}
                placeholder="Filter by roll number, name, or email..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <ul role="listbox" className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <li className="px-4 py-6 text-center text-sm text-slate-500">
                Searching students...
              </li>
            ) : filteredStudents.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-slate-500">
                No matching students found.
              </li>
            ) : (
              filteredStudents.map((student) => {
                const isSelected = student.studentId === selectedStudentId;
                return (
                  <li key={student.studentId}>
                    <button
                      type="button"
                      onClick={() => handleChoose(student)}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left transition hover:bg-indigo-50/70 ${
                        isSelected ? 'bg-indigo-50' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
                            {student.rollNumber}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">
                            {student.firstName} {student.lastName}
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                            CGPA {Number(student.cgpa).toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">{student.email}</p>
                      </div>
                      {isSelected ? <Check className="ml-2 h-4 w-4 shrink-0 text-indigo-600" /> : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
