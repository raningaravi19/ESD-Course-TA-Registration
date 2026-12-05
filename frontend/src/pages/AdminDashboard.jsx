import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  Filter,
  GraduationCap,
  Link2,
  Loader2,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { adminApi, extractApiError } from '../api/client';
import { useToast } from '../context/ToastContext';

const TABS = [
  { id: 'mappings', label: 'Faculty-Course Mappings', icon: Link2 },
  { id: 'tas', label: 'All TA Allocations', icon: ClipboardList },
  { id: 'courses', label: 'All Courses', icon: BookOpen },
  { id: 'students', label: 'All Students', icon: Users },
];

export default function AdminDashboard() {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('mappings');
  const [loading, setLoading] = useState(true);

  const [courses, setCourses] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [students, setStudents] = useState([]);
  const [facultyCourses, setFacultyCourses] = useState([]);
  const [allTas, setAllTas] = useState([]);

  // Assign Faculty -> Course form state
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState(null);

  // Filters
  const [taCourseFilter, setTaCourseFilter] = useState('');
  const [studentQuery, setStudentQuery] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [coursesRes, facultyRes, studentsRes, mappingsRes, tasRes] = await Promise.all([
        adminApi.getAllCourses(),
        adminApi.getAllFaculty(),
        adminApi.getAllStudents(''),
        adminApi.getAllFacultyCourses(),
        adminApi.getAllTas(null),
      ]);
      setCourses(coursesRes.data);
      setFacultyList(facultyRes.data);
      setStudents(studentsRes.data);
      setFacultyCourses(mappingsRes.data);
      setAllTas(tasRes.data);
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAssignFacultyCourse = async (e) => {
    e.preventDefault();
    setAssignError(null);

    if (!selectedFacultyId || !selectedCourseId) {
      setAssignError({
        status: 400,
        message: 'Please select both a Faculty member and a Course.',
      });
      return;
    }

    setAssigning(true);
    try {
      const res = await adminApi.assignFacultyCourse(
        Number(selectedFacultyId),
        Number(selectedCourseId)
      );
      toast.success(
        `Assigned ${res.data.facultyName} to ${res.data.courseCode} (${res.data.courseName}).`,
        'Course Assigned'
      );
      setFacultyCourses((prev) => [...prev, res.data]);
    } catch (err) {
      const parsed = extractApiError(err);
      setAssignError({ status: parsed.status, message: parsed.message });
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassignMapping = async (mapping) => {
    try {
      await adminApi.unassignFacultyCourse(mapping.id);
      toast.success(
        `Unassigned ${mapping.facultyName} from ${mapping.courseCode}.`,
        'Mapping Removed'
      );
      setFacultyCourses((prev) => prev.filter((item) => item.id !== mapping.id));
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    }
  };

  const handleRemoveTa = async (ta) => {
    try {
      await adminApi.removeTa(ta.id);
      toast.success(
        `Removed ${ta.studentFirstName} ${ta.studentLastName} as TA from ${ta.courseCode}.`,
        'TA Removed'
      );
      setAllTas((prev) => prev.filter((item) => item.id !== ta.id));
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    }
  };

  const filteredTas = useMemo(() => {
    if (!taCourseFilter) return allTas;
    return allTas.filter((ta) => String(ta.courseId) === taCourseFilter);
  }, [allTas, taCourseFilter]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      return (
        s.rollNumber.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [students, studentQuery]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              University Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage faculty-course assignments and audit TA allocations across the entire
              university.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh All
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Courses</span>
              <BookOpen className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{courses.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Registered Faculty</span>
              <GraduationCap className="h-5 w-5 text-purple-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{facultyList.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Students</span>
              <Users className="h-5 w-5 text-sky-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{students.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">University TA Allocations</span>
              <ClipboardList className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{allTas.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm text-slate-500">Loading university records...</p>
          </div>
        ) : null}

        {/* Tab 1: Faculty-Course Mappings */}
        {!loading && activeTab === 'mappings' ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Assign Course to Faculty Form */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Assign Course to Faculty</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Grant a faculty member teaching ownership in{' '}
                <code className="text-slate-700">faculty_courses</code>.
              </p>

              {assignError ? (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div>
                    {assignError.status ? (
                      <span className="mr-1.5 rounded bg-rose-200 px-1.5 py-0.5 font-bold">
                        HTTP {assignError.status}
                      </span>
                    ) : null}
                    {assignError.message}
                  </div>
                </div>
              ) : null}

              <form onSubmit={handleAssignFacultyCourse} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="admin-faculty-select"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Faculty Member
                  </label>
                  <select
                    id="admin-faculty-select"
                    value={selectedFacultyId}
                    onChange={(e) => {
                      setSelectedFacultyId(e.target.value);
                      setAssignError(null);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">-- Select faculty --</option>
                    {facultyList.map((f) => (
                      <option key={f.employeeId} value={f.employeeId}>
                        {f.firstName} {f.lastName} ({f.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-course-select"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Course
                  </label>
                  <select
                    id="admin-course-select"
                    value={selectedCourseId}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      setAssignError(null);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">-- Select course --</option>
                    {courses.map((c) => (
                      <option key={c.courseId} value={c.courseId}>
                        {c.courseCode} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={assigning}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {assigning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" />
                      Assign Course
                    </>
                  )}
                </button>
              </form>
            </section>

            {/* Faculty-Course Mappings Table */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-bold text-slate-900">
                  Active Faculty-Course Mappings ({facultyCourses.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Course</th>
                      <th className="px-5 py-3">Faculty</th>
                      <th className="px-5 py-3">Department</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {facultyCourses.map((fc) => (
                      <tr key={fc.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                            {fc.courseCode}
                          </span>
                          <p className="mt-0.5 font-medium text-slate-900">{fc.courseName}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{fc.facultyName}</p>
                          <p className="text-xs text-slate-500">{fc.facultyEmail}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">{fc.departmentName}</td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleUnassignMapping(fc)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Unassign
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : null}

        {/* Tab 2: All TA Allocations */}
        {!loading && activeTab === 'tas' ? (
          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  All University TA Allocations ({filteredTas.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Cross-department view of all Teaching Assistants registered in{' '}
                  <code className="text-slate-700">course_ta</code>.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-400" />
                <select
                  value={taCourseFilter}
                  onChange={(e) => setTaCourseFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                >
                  <option value="">All Courses</option>
                  {courses.map((c) => (
                    <option key={c.courseId} value={c.courseId}>
                      {c.courseCode} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Course</th>
                    <th className="px-5 py-3">Instructor</th>
                    <th className="px-5 py-3">Roll No.</th>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">CGPA</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTas.map((ta) => (
                    <tr key={ta.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                          {ta.courseCode}
                        </span>
                        <p className="mt-0.5 text-xs font-medium text-slate-800">
                          {ta.courseName}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{ta.courseFaculty}</td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                        {ta.rollNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {ta.studentFirstName} {ta.studentLastName}
                        </p>
                        <p className="text-xs text-slate-500">{ta.studentEmail}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {Number(ta.studentCgpa).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveTa(ta)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {/* Tab 3: All Courses */}
        {!loading && activeTab === 'courses' ? (
          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900">
                University Course Catalog ({courses.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Code</th>
                    <th className="px-5 py-3">Course Title</th>
                    <th className="px-5 py-3">Term / Year</th>
                    <th className="px-5 py-3">Lead Faculty</th>
                    <th className="px-5 py-3">Credits</th>
                    <th className="px-5 py-3">Capacity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {courses.map((c) => (
                    <tr key={c.courseId} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-indigo-700">
                        {c.courseCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        <p className="max-w-md truncate text-xs text-slate-500">{c.description}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {c.term} {c.year}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-800">{c.faculty}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">{c.credits}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">{c.capacity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {/* Tab 4: All Students */}
        {!loading && activeTab === 'students' ? (
          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold text-slate-900">
                University Students ({filteredStudents.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search by roll no, name, email..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Roll Number</th>
                    <th className="px-5 py-3">Student Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">CGPA</th>
                    <th className="px-5 py-3">Credits</th>
                    <th className="px-5 py-3">Grad Year</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <tr key={s.studentId} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                        {s.rollNumber}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {s.firstName} {s.lastName}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{s.email}</td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {Number(s.cgpa).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">{s.totalCredits}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">{s.graduationYear}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
