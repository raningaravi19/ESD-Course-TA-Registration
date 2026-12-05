package com.academicerp.ta.service;

import com.academicerp.ta.config.AppProperties;
import com.academicerp.ta.dto.UserProfileDto;
import com.academicerp.ta.entity.Employee;
import com.academicerp.ta.exception.ForbiddenOperationException;
import com.academicerp.ta.repository.EmployeeRepository;
import com.academicerp.ta.security.Role;
import com.academicerp.ta.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final AppProperties appProperties;
    private final EmployeeRepository employeeRepository;

    public AuthService(AppProperties appProperties, EmployeeRepository employeeRepository) {
        this.appProperties = appProperties;
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public UserPrincipal resolveUserPrincipal(String email, String googleName, String pictureUrl) {
        if (email == null || email.isBlank()) {
            throw new ForbiddenOperationException(
                    "Access denied (403 Forbidden): Google account did not provide an email address.");
        }

        String normalizedEmail = email.trim();
        String configuredAdminEmail = appProperties.getAdminEmail();

        if (configuredAdminEmail != null && normalizedEmail.equalsIgnoreCase(configuredAdminEmail.trim())) {
            Optional<Employee> employeeOpt = employeeRepository.findByEmailIgnoreCaseWithDepartment(normalizedEmail);
            String displayName = (googleName != null && !googleName.isBlank())
                    ? googleName
                    : employeeOpt.map(Employee::getFullName).orElse("System Administrator");
            return new UserPrincipal(
                    normalizedEmail,
                    displayName,
                    Role.ADMIN,
                    employeeOpt.map(Employee::getEmployeeId).orElse(null),
                    employeeOpt.map(Employee::getTitle).orElse("Administrator"),
                    employeeOpt.map(e -> e.getDepartment().getName()).orElse("Administration"),
                    pictureUrl
            );
        }

        Employee faculty = employeeRepository.findByEmailIgnoreCaseWithDepartment(normalizedEmail)
                .orElseThrow(() -> new ForbiddenOperationException(
                        "Access denied (403 Forbidden): Email '" + normalizedEmail
                                + "' is neither the configured Admin nor a registered Faculty member."));

        String fullName = faculty.getFullName();
        return new UserPrincipal(
                faculty.getEmail(),
                fullName,
                Role.FACULTY,
                faculty.getEmployeeId(),
                faculty.getTitle(),
                faculty.getDepartment().getName(),
                pictureUrl
        );
    }

    public UserProfileDto toProfileDto(UserPrincipal principal) {
        return new UserProfileDto(
                principal.email(),
                principal.fullName(),
                principal.role().name(),
                principal.employeeId(),
                principal.title(),
                principal.departmentName(),
                principal.pictureUrl()
        );
    }
}
