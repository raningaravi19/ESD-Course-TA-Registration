package com.academicerp.ta.service;

import com.academicerp.ta.dto.CourseDto;
import com.academicerp.ta.dto.StudentDto;
import com.academicerp.ta.dto.TaAllocationRequest;
import com.academicerp.ta.dto.TaAllocationResponse;
import com.academicerp.ta.entity.Course;
import com.academicerp.ta.entity.CourseTa;
import com.academicerp.ta.entity.Student;
import com.academicerp.ta.exception.ConflictException;
import com.academicerp.ta.exception.ForbiddenOperationException;
import com.academicerp.ta.exception.ResourceNotFoundException;
import com.academicerp.ta.repository.CourseRepository;
import com.academicerp.ta.repository.CourseTaRepository;
import com.academicerp.ta.repository.FacultyCourseRepository;
import com.academicerp.ta.repository.StudentRepository;
import com.academicerp.ta.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FacultyTaService {

    private final FacultyCourseRepository facultyCourseRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final CourseTaRepository courseTaRepository;

    public FacultyTaService(
            FacultyCourseRepository facultyCourseRepository,
            CourseRepository courseRepository,
            StudentRepository studentRepository,
            CourseTaRepository courseTaRepository) {
        this.facultyCourseRepository = facultyCourseRepository;
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.courseTaRepository = courseTaRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseDto> getMyCourses(UserPrincipal principal) {
        Integer facultyId = requireFacultyEmployeeId(principal);
        return facultyCourseRepository.findByFacultyEmployeeIdWithDetails(facultyId).stream()
                .map(fc -> CourseDto.fromEntity(fc.getCourse()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudentDto> searchStudents(String query) {
        String sanitized = (query == null || query.isBlank()) ? null : query.trim();
        return studentRepository.searchStudents(sanitized).stream()
                .map(StudentDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TaAllocationResponse> getMyCourseTas(UserPrincipal principal, Integer courseId) {
        Integer facultyId = requireFacultyEmployeeId(principal);

        if (courseId != null) {
            Course course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Course not found with id: " + courseId));
            verifyFacultyTeachesCourse(facultyId, course);
            return courseTaRepository.findByCourseIdWithDetails(courseId).stream()
                    .map(TaAllocationResponse::fromEntity)
                    .toList();
        }

        List<Integer> myCourseIds = facultyCourseRepository.findCourseIdsByFacultyId(facultyId);
        if (myCourseIds.isEmpty()) {
            return List.of();
        }
        return courseTaRepository.findByCourseIdsWithDetails(myCourseIds).stream()
                .map(TaAllocationResponse::fromEntity)
                .toList();
    }

    @Transactional
    public TaAllocationResponse allocateTa(UserPrincipal principal, TaAllocationRequest request) {
        Integer facultyId = requireFacultyEmployeeId(principal);

        Course course = courseRepository.findById(request.courseId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Course not found with id: " + request.courseId()));

        Student student = studentRepository.findById(request.studentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with id: " + request.studentId()));

        verifyFacultyTeachesCourse(facultyId, course);

        if (courseTaRepository.existsByCourseCourseIdAndStudentStudentId(
                course.getCourseId(), student.getStudentId())) {
            throw new ConflictException(String.format(
                    "Student %s (%s) is already registered as a TA for %s - %s.",
                    student.getFullName(), student.getRollNumber(),
                    course.getCourseCode(), course.getName()));
        }

        CourseTa saved = courseTaRepository.save(new CourseTa(course, student));
        return TaAllocationResponse.fromEntity(saved);
    }

    @Transactional
    public void removeTa(UserPrincipal principal, Integer allocationId) {
        Integer facultyId = requireFacultyEmployeeId(principal);

        CourseTa allocation = courseTaRepository.findByIdWithDetails(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "TA allocation not found with id: " + allocationId));

        verifyFacultyTeachesCourse(facultyId, allocation.getCourse());
        courseTaRepository.delete(allocation);
    }

    private Integer requireFacultyEmployeeId(UserPrincipal principal) {
        if (principal == null || principal.employeeId() == null) {
            throw new ForbiddenOperationException(
                    "Access denied: Authenticated user is not linked to a faculty employee record.");
        }
        return principal.employeeId();
    }

    private void verifyFacultyTeachesCourse(Integer facultyId, Course course) {
        boolean teaches = facultyCourseRepository.existsByFacultyEmployeeIdAndCourseCourseId(
                facultyId, course.getCourseId());
        if (!teaches) {
            throw new ForbiddenOperationException(String.format(
                    "Access denied: You are not assigned to teach course %s (%s).",
                    course.getCourseCode(), course.getName()));
        }
    }
}
