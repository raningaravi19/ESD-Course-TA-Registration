package com.academicerp.ta.controller;

import com.academicerp.ta.dto.CourseDto;
import com.academicerp.ta.dto.StudentDto;
import com.academicerp.ta.dto.TaAllocationRequest;
import com.academicerp.ta.dto.TaAllocationResponse;
import com.academicerp.ta.security.UserPrincipal;
import com.academicerp.ta.service.FacultyTaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/faculty")
@PreAuthorize("hasRole('FACULTY')")
public class FacultyTaController {

    private final FacultyTaService facultyTaService;

    public FacultyTaController(FacultyTaService facultyTaService) {
        this.facultyTaService = facultyTaService;
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto>> getMyCourses(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(facultyTaService.getMyCourses(principal));
    }

    @GetMapping("/students")
    public ResponseEntity<List<StudentDto>> searchStudents(
            @RequestParam(name = "q", required = false) String query) {
        return ResponseEntity.ok(facultyTaService.searchStudents(query));
    }

    @GetMapping("/tas")
    public ResponseEntity<List<TaAllocationResponse>> getMyCourseTas(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "courseId", required = false) Integer courseId) {
        return ResponseEntity.ok(facultyTaService.getMyCourseTas(principal, courseId));
    }

    @PostMapping("/tas")
    public ResponseEntity<TaAllocationResponse> allocateTa(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody TaAllocationRequest request) {
        TaAllocationResponse created = facultyTaService.allocateTa(principal, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/tas/{id}")
    public ResponseEntity<Map<String, String>> removeTa(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("id") Integer allocationId) {
        facultyTaService.removeTa(principal, allocationId);
        return ResponseEntity.ok(Map.of("message", "TA allocation removed successfully."));
    }
}
