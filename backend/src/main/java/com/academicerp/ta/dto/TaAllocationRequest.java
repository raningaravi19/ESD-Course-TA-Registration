package com.academicerp.ta.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record TaAllocationRequest(
        @NotNull(message = "Course selection (courseId) is required.")
        @Positive(message = "courseId must be a positive integer.")
        Integer courseId,

        @NotNull(message = "Student selection (studentId) is required.")
        @Positive(message = "studentId must be a positive integer.")
        Integer studentId
) {
}
