package com.academicerp.ta.dto;

import com.academicerp.ta.entity.Employee;

public record EmployeeDto(
        Integer employeeId,
        String firstName,
        String lastName,
        String email,
        String title,
        String photographPath,
        Integer departmentId,
        String departmentName
) {
    public static EmployeeDto fromEntity(Employee employee) {
        return new EmployeeDto(
                employee.getEmployeeId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail(),
                employee.getTitle(),
                employee.getPhotographPath(),
                employee.getDepartment().getDepartmentId(),
                employee.getDepartment().getName()
        );
    }
}
