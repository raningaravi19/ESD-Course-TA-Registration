package com.academicerp.ta.service;

import com.academicerp.ta.dto.*;
import com.academicerp.ta.entity.Course;
import com.academicerp.ta.entity.CourseTa;
import com.academicerp.ta.entity.Employee;
import com.academicerp.ta.entity.FacultyCourse;
import com.academicerp.ta.exception.ConflictException;
import com.academicerp.ta.exception.ResourceNotFoundException;
import com.academicerp.ta.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final CourseRepository courseRepository;
    private final EmployeeRepository employeeRepository;
    private final StudentRepository studentRepository;
    private final FacultyCourseRepository facultyCourseRepository;
    private final CourseTaRepository courseTaRepository;

    public AdminService(
            CourseRepository courseRepository,
            EmployeeRepository employeeRepository,
            StudentRepository studentRepository,
            FacultyCourseRepository facultyCourseRepository,
            CourseTaRepository courseTaRepository) {
        this.courseRepository = courseRepository;
        this.employeeRepository = employeeRepository;
        this.studentRepository = studentRepository;
        this.facultyCourseRepository = facultyCourseRepository;
        this.courseTaRepository = courseTaRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseDto> getAllCourses() {
        return courseRepository.findAllByOrderByCourseCodeAsc().stream()
                .map(CourseDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EmployeeDto> getAllFaculty() {
        return employeeRepository.findAllWithDepartment().stream()
                .map(EmployeeDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getAllStudents(String query) {
        String sanitized = (query == null || query.isBlank()) ? null : query.trim();
        return studentRepository.searchStudents(sanitized).stream()
                .map(StudentDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FacultyCourseResponse> getAllFacultyCourses() {
        return facultyCourseRepository.findAllWithDetails().stream()
                .map(FacultyCourseResponse::fromEntity)
                .toList();
    }

    @Transactional
    public FacultyCourseResponse assignFacultyToCourse(FacultyCourseAssignRequest request) {
        Employee faculty = employeeRepository.findById(request.facultyId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Faculty employee not found with id: " + request.facultyId()));

        Course course = courseRepository.findById(request.courseId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Course not found with id: " + request.courseId()));

        if (facultyCourseRepository.existsByFacultyEmployeeIdAndCourseCourseId(
                faculty.getEmployeeId(), course.getCourseId())) {
            throw new ConflictException(String.format(
                    "%s is already assigned to teach %s (%s).",
                    faculty.getFullName(), course.getCourseCode(), course.getName()));
        }

        FacultyCourse saved = facultyCourseRepository.save(new FacultyCourse(faculty, course));
        // Eagerly fetch department name safely within transaction
        saved.getFaculty().getDepartment().getName();
        return FacultyCourseResponse.fromEntity(saved);
    }

    @Transactional
    public void unassignFacultyCourse(Integer mappingId) {
        FacultyCourse mapping = facultyCourseRepository.findById(mappingId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Faculty-course mapping not found with id: " + mappingId));
        facultyCourseRepository.delete(mapping);
    }

    @Transactional(readOnly = true)
    public List<TaAllocationResponse> getAllTaAllocations(Integer courseId) {
        if (courseId != null) {
            if (!courseRepository.existsById(courseId)) {
                throw new ResourceNotFoundException("Course not found with id: " + courseId);
            }
            return courseTaRepository.findByCourseIdWithDetails(courseId).stream()
                    .map(TaAllocationResponse::fromEntity)
                    .toList();
        }
        return courseTaRepository.findAllWithDetails().stream()
                .map(TaAllocationResponse::fromEntity)
                .toList();
    }

    @Transactional
    public void removeTaAllocationAsAdmin(Integer allocationId) {
        CourseTa allocation = courseTaRepository.findById(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "TA allocation not found with id: " + allocationId));
        courseTaRepository.delete(allocation);
    }
}
