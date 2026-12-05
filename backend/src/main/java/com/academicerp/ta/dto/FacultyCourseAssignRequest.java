package com.academicerp.ta.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record FacultyCourseAssignRequest(
        @NotNull(message = "Faculty selection (facultyId) is required.")
        @Positive(message = "facultyId must be a positive integer.")
        Integer facultyId,

        @NotNull(message = "Course selection (courseId) is required.")
        @Positive(message = "courseId must be a positive integer.")
        Integer courseId
) {
}
