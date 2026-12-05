package com.academicerp.ta.dto;

import com.academicerp.ta.entity.Course;

public record CourseDto(
        Integer courseId,
        String courseCode,
        String name,
        String description,
        Integer year,
        String term,
        String faculty,
        Integer credits,
        Integer capacity
) {
    public static CourseDto fromEntity(Course course) {
        return new CourseDto(
                course.getCourseId(),
                course.getCourseCode(),
                course.getName(),
                course.getDescription(),
                course.getYear(),
                course.getTerm(),
                course.getFaculty(),
                course.getCredits(),
                course.getCapacity()
        );
    }
}
