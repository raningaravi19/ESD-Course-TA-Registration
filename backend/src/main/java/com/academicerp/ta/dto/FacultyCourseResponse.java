package com.academicerp.ta.dto;

import com.academicerp.ta.entity.Course;
import com.academicerp.ta.entity.Employee;
import com.academicerp.ta.entity.FacultyCourse;

public record FacultyCourseResponse(
        Integer id,
        Integer facultyId,
        String facultyName,
        String facultyEmail,
        String facultyTitle,
        String departmentName,
        Integer courseId,
        String courseCode,
        String courseName,
        Integer year,
        String term,
        Integer credits
) {
    public static FacultyCourseResponse fromEntity(FacultyCourse fc) {
        Employee faculty = fc.getFaculty();
        Course course = fc.getCourse();
        return new FacultyCourseResponse(
                fc.getId(),
                faculty.getEmployeeId(),
                faculty.getFullName(),
                faculty.getEmail(),
                faculty.getTitle(),
                faculty.getDepartment().getName(),
                course.getCourseId(),
                course.getCourseCode(),
                course.getName(),
                course.getYear(),
                course.getTerm(),
                course.getCredits()
        );
    }
}
