import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Filter,
  GraduationCap,
  Loader2,
  PlusCircle,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StudentSearchSelect from '../components/StudentSearchSelect';
import { extractApiError, facultyApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [tas, setTas] = useState([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [tasLoading, setTasLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);

  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [filterCourseId, setFilterCourseId] = useState('');
  const [formError, setFormError] = useState(null);

  const loadDashboardData = useCallback(async () => {
    setInitialLoading(true);
    try {
      const [coursesRes, studentsRes, tasRes] = await Promise.all([
        facultyApi.getMyCourses(),
        facultyApi.searchStudents(''),
        facultyApi.getMyTas(null),
      ]);
      setCourses(coursesRes.data);
      setStudents(studentsRes.data);
      setTas(tasRes.data);

      if (coursesRes.data.length > 0 && !selectedCourseId) {
        setSelectedCourseId(String(coursesRes.data[0].courseId));
      }
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setInitialLoading(false);
    }
  }, [toast, selectedCourseId]);

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = async (courseIdValue) => {
    setFilterCourseId(courseIdValue);
    setTasLoading(true);
    try {
      const res = await facultyApi.getMyTas(courseIdValue ? Number(courseIdValue) : null);
      setTas(res.data);
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setTasLoading(false);
    }
  };

  const handleStudentSearch = async (query) => {
    setStudentsLoading(true);
    try {
      const res = await facultyApi.searchStudents(query);
      setStudents(res.data);
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleAllocateTa = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedCourseId) {
      setFormError({ status: 400, message: 'Please select one of your courses.' });
      return;
    }
    if (!selectedStudentId) {
      setFormError({ status: 400, message: 'Please search and select a student to register as TA.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await facultyApi.allocateTa(Number(selectedCourseId), Number(selectedStudentId));
      toast.success(
        `${res.data.studentFirstName} ${res.data.studentLastName} (${res.data.rollNumber}) registered as TA for ${res.data.courseCode}.`,
        'TA Allocated'
      );
      setSelectedStudentId('');
      // Refresh TAs respecting active filter
      const tasRes = await facultyApi.getMyTas(filterCourseId ? Number(filterCourseId) : null);
      setTas(tasRes.data);
    } catch (err) {
      const parsed = extractApiError(err);
      setFormError({ status: parsed.status, message: parsed.message });
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveTa = async (allocation) => {
    setRemovingId(allocation.id);
    try {
      await facultyApi.removeTa(allocation.id);
      toast.success(
        `Removed ${allocation.studentFirstName} ${allocation.studentLastName} from ${allocation.courseCode}.`,
        'TA Unassigned'
      );
      setConfirmRemoveId(null);
      setTas((prev) => prev.filter((item) => item.id !== allocation.id));
    } catch (err) {
      const parsed = extractApiError(err);
      toast.error(parsed.message, parsed.error, parsed.status);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome & Refresh Bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Faculty TA Management
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Welcome, <span className="font-semibold text-slate-800">{user?.fullName}</span>
              {user?.title ? ` (${user.title})` : ''}. Register and manage Teaching Assistants for
              your assigned courses.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboardData}
            disabled={initialLoading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${initialLoading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Courses Taught</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BookOpen className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{courses.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Allocated TAs (Filtered)</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{tas.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Eligible Student Directory</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Users className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{students.length}</p>
          </div>
        </div>

        {initialLoading ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm text-slate-500">Loading your courses and TA allocations...</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Left Column: My Courses + Register TA Form */}
            <div className="space-y-6 lg:col-span-5">
              {/* My Courses Overview */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">My Assigned Courses</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Only courses mapped to you in <code className="text-slate-700">faculty_courses</code>{' '}
                  are available for TA allocation.
                </p>

                {courses.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
                    No courses are currently assigned to you. Contact an Admin to assign courses.
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {courses.map((course) => (
                      <div
                        key={course.courseId}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-800">
                              {course.courseCode}
                            </span>
                            <span className="truncate text-sm font-semibold text-slate-900">
                              {course.name}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {course.term} {course.year} · {course.credits} Credits · Cap{' '}
                            {course.capacity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Register & Allocate TA Form */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <PlusCircle className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">Register & Allocate TA</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Select one of your courses and search for a student to allocate as Teaching
                  Assistant.
                </p>

                {formError ? (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div>
                      {formError.status ? (
                        <span className="mr-2 rounded bg-rose-200 px-1.5 py-0.5 text-xs font-bold text-rose-900">
                          HTTP {formError.status}
                        </span>
                      ) : null}
                      <span>{formError.message}</span>
                    </div>
                  </div>
                ) : null}

                <form onSubmit={handleAllocateTa} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="course-select"
                      className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                      Course (Drop Down Selection)
                    </label>
                    <select
                      id="course-select"
                      value={selectedCourseId}
                      onChange={(e) => {
                        setSelectedCourseId(e.target.value);
                        setFormError(null);
                      }}
                      disabled={courses.length === 0 || submitting}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100"
                    >
                      {courses.length === 0 ? (
                        <option value="">No assigned courses available</option>
                      ) : (
                        <>
                          <option value="">-- Select a course you teach --</option>
                          {courses.map((course) => (
                            <option key={course.courseId} value={course.courseId}>
                              {course.courseCode} — {course.name} ({course.term} {course.year})
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Student (Searchable Selection)
                    </label>
                    <StudentSearchSelect
                      students={students}
                      selectedStudentId={selectedStudentId}
                      onSelect={(id) => {
                        setSelectedStudentId(id);
                        setFormError(null);
                      }}
                      onSearchQueryChange={handleStudentSearch}
                      loading={studentsLoading}
                      disabled={courses.length === 0 || submitting}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || courses.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Allocating TA...
                      </>
                    ) : (
                      <>
                        <PlusCircle className="h-4 w-4" />
                        Register & Allocate TA
                      </>
                    )}
                  </button>
                </form>
              </section>
            </div>

            {/* Right Column: Allocated TAs Table */}
            <div className="lg:col-span-7">
              <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Allocated Teaching Assistants
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Manage TAs registered across your courses
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-slate-400" />
                    <select
                      aria-label="Filter TAs by course"
                      value={filterCourseId}
                      onChange={(e) => handleFilterChange(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="">All My Courses</option>
                      {courses.map((course) => (
                        <option key={course.courseId} value={course.courseId}>
                          {course.courseCode} — {course.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {tasLoading ? (
                  <div className="flex items-center justify-center py-14">
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                    <span className="ml-2 text-sm text-slate-500">Filtering TAs...</span>
                  </div>
                ) : tas.length === 0 ? (
                  <div className="p-10 text-center">
                    <Users className="mx-auto h-10 w-10 text-slate-300" />
                    <h3 className="mt-3 text-sm font-semibold text-slate-900">
                      No TAs Allocated Yet
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Use the &ldquo;Register &amp; Allocate TA&rdquo; form to assign a student to
                      one of your courses.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-3.5">Course</th>
                          <th className="px-5 py-3.5">Roll No.</th>
                          <th className="px-5 py-3.5">Student</th>
                          <th className="px-5 py-3.5">CGPA</th>
                          <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {tas.map((ta) => (
                          <tr key={ta.id} className="transition hover:bg-slate-50/70">
                            <td className="px-5 py-4">
                              <span className="inline-block rounded bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                                {ta.courseCode}
                              </span>
                              <p className="mt-0.5 text-xs font-medium text-slate-700">
                                {ta.courseName}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-slate-800">
                              {ta.rollNumber}
                            </td>
                            <td className="px-5 py-4">
                              <p className="font-semibold text-slate-900">
                                {ta.studentFirstName} {ta.studentLastName}
                              </p>
                              <p className="text-xs text-slate-500">{ta.studentEmail}</p>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4">
                              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                {Number(ta.studentCgpa).toFixed(2)}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right">
                              {confirmRemoveId === ta.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={removingId === ta.id}
                                    onClick={() => handleRemoveTa(ta)}
                                    className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                                  >
                                    {removingId === ta.id ? 'Removing...' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmRemoveId(null)}
                                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(ta.id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Unassign
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
