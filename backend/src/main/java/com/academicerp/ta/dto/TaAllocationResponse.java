package com.academicerp.ta.dto;

import com.academicerp.ta.entity.Course;
import com.academicerp.ta.entity.CourseTa;
import com.academicerp.ta.entity.Student;

import java.math.BigDecimal;

public record TaAllocationResponse(
        Integer id,
        Integer courseId,
        String courseCode,
        String courseName,
        String courseTerm,
        Integer courseYear,
        String courseFaculty,
        Integer studentId,
        String rollNumber,
        String studentFirstName,
        String studentLastName,
        String studentEmail,
        BigDecimal studentCgpa
) {
    public static TaAllocationResponse fromEntity(CourseTa courseTa) {
        Course course = courseTa.getCourse();
        Student student = courseTa.getStudent();
        return new TaAllocationResponse(
                courseTa.getId(),
                course.getCourseId(),
                course.getCourseCode(),
                course.getName(),
                course.getTerm(),
                course.getYear(),
                course.getFaculty(),
                student.getStudentId(),
                student.getRollNumber(),
                student.getFirstName(),
                student.getLastName(),
                student.getEmail(),
                student.getCgpa()
        );
    }
}
