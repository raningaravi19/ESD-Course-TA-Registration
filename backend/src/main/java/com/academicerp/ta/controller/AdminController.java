package com.academicerp.ta.controller;

import com.academicerp.ta.dto.*;
import com.academicerp.ta.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto>> getAllCourses() {
        return ResponseEntity.ok(adminService.getAllCourses());
    }

    @GetMapping("/faculty")
    public ResponseEntity<List<EmployeeDto>> getAllFaculty() {
        return ResponseEntity.ok(adminService.getAllFaculty());
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentDto>> getAllStudents(
            @RequestParam(name = "q", required = false) String query) {
        return ResponseEntity.ok(adminService.getAllStudents(query));
    }

    @GetMapping("/faculty-courses")
    public ResponseEntity<List<FacultyCourseResponse>> getAllFacultyCourses() {
        return ResponseEntity.ok(adminService.getAllFacultyCourses());
    }

    @PostMapping("/faculty-courses")
    public ResponseEntity<FacultyCourseResponse> assignFacultyToCourse(
            @Valid @RequestBody FacultyCourseAssignRequest request) {
        FacultyCourseResponse created = adminService.assignFacultyToCourse(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/faculty-courses/{id}")
    public ResponseEntity<Map<String, String>> unassignFacultyCourse(
            @PathVariable("id") Integer mappingId) {
        adminService.unassignFacultyCourse(mappingId);
        return ResponseEntity.ok(Map.of("message", "Faculty-course mapping unassigned successfully."));
    }

    @GetMapping("/tas")
    public ResponseEntity<List<TaAllocationResponse>> getAllTaAllocations(
            @RequestParam(name = "courseId", required = false) Integer courseId) {
        return ResponseEntity.ok(adminService.getAllTaAllocations(courseId));
    }

    @DeleteMapping("/tas/{id}")
    public ResponseEntity<Map<String, String>> removeTaAllocation(
            @PathVariable("id") Integer allocationId) {
        adminService.removeTaAllocationAsAdmin(allocationId);
        return ResponseEntity.ok(Map.of("message", "TA allocation removed successfully."));
    }
}
