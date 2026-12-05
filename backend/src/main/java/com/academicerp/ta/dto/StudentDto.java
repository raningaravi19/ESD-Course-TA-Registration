package com.academicerp.ta.dto;

import com.academicerp.ta.entity.Student;

import java.math.BigDecimal;

public record StudentDto(
        Integer studentId,
        String rollNumber,
        String firstName,
        String lastName,
        String email,
        String photographPath,
        BigDecimal cgpa,
        Integer totalCredits,
        Integer graduationYear,
        Integer domain,
        Integer specialisation,
        Integer placementId
) {
    public static StudentDto fromEntity(Student student) {
        return new StudentDto(
                student.getStudentId(),
                student.getRollNumber(),
                student.getFirstName(),
                student.getLastName(),
                student.getEmail(),
                student.getPhotographPath(),
                student.getCgpa(),
                student.getTotalCredits(),
                student.getGraduationYear(),
                student.getDomain(),
                student.getSpecialisation(),
                student.getPlacementId()
        );
    }
}
