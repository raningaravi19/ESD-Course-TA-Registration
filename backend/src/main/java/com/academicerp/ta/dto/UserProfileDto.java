package com.academicerp.ta.dto;

public record UserProfileDto(
        String email,
        String fullName,
        String role,
        Integer employeeId,
        String title,
        String departmentName,
        String pictureUrl
) {
}
