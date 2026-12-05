package com.academicerp.ta;

import com.academicerp.ta.entity.*;
import com.academicerp.ta.exception.ForbiddenOperationException;
import com.academicerp.ta.repository.*;
import com.academicerp.ta.security.JwtService;
import com.academicerp.ta.security.Role;
import com.academicerp.ta.security.UserPrincipal;
import com.academicerp.ta.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AcademicErpTaIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JwtService jwtService;
    @Autowired private AuthService authService;

    @Autowired private CourseTaRepository courseTaRepository;
    @Autowired private FacultyCourseRepository facultyCourseRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private CourseRepository courseRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private DepartmentRepository departmentRepository;

    private Employee faculty1;
    private Employee faculty2;
    private Course course1;
    private Course course2;
    private Student student1;
    private Student student2;
    private CourseTa existingAllocationCourse2;

    private String faculty1Token;
    private String adminToken;

    @BeforeEach
    void setUp() {
        courseTaRepository.deleteAll();
        facultyCourseRepository.deleteAll();
        studentRepository.deleteAll();
        courseRepository.deleteAll();
        employeeRepository.deleteAll();
        departmentRepository.deleteAll();

        Department cse = new Department();
        cse.setName("Computer Science & Engineering");
        cse.setCapacity(60);
        cse = departmentRepository.save(cse);

        faculty1 = new Employee();
        faculty1.setFirstName("Anand");
        faculty1.setLastName("Sharma");
        faculty1.setEmail("faculty.anand@iiitb.ac.in");
        faculty1.setTitle("Professor");
        faculty1.setDepartment(cse);
        faculty1 = employeeRepository.save(faculty1);

        faculty2 = new Employee();
        faculty2.setFirstName("Meera");
        faculty2.setLastName("Nair");
        faculty2.setEmail("faculty.meera@iiitb.ac.in");
        faculty2.setTitle("Associate Professor");
        faculty2.setDepartment(cse);
        faculty2 = employeeRepository.save(faculty2);

        course1 = new Course();
        course1.setCourseCode("CS513");
        course1.setName("Enterprise Software Development");
        course1.setDescription("Spring Boot & React");
        course1.setYear(2026);
        course1.setTerm("Spring");
        course1.setFaculty("Prof. Anand Sharma");
        course1.setCredits(4);
        course1.setCapacity(120);
        course1 = courseRepository.save(course1);

        course2 = new Course();
        course2.setCourseCode("CS524");
        course2.setName("Distributed Systems");
        course2.setDescription("Consensus and fault tolerance");
        course2.setYear(2026);
        course2.setTerm("Spring");
        course2.setFaculty("Dr. Meera Nair");
        course2.setCredits(4);
        course2.setCapacity(90);
        course2 = courseRepository.save(course2);

        facultyCourseRepository.save(new FacultyCourse(faculty1, course1));
        facultyCourseRepository.save(new FacultyCourse(faculty2, course2));

        student1 = new Student();
        student1.setRollNumber("MT2025001");
        student1.setFirstName("Aarav");
        student1.setLastName("Patel");
        student1.setEmail("aarav.patel@iiitb.ac.in");
        student1.setCgpa(new BigDecimal("9.42"));
        student1.setTotalCredits(48);
        student1.setGraduationYear(2027);
        student1 = studentRepository.save(student1);

        student2 = new Student();
        student2.setRollNumber("MT2025002");
        student2.setFirstName("Diya");
        student2.setLastName("Menon");
        student2.setEmail("diya.menon@iiitb.ac.in");
        student2.setCgpa(new BigDecimal("9.18"));
        student2.setTotalCredits(44);
        student2.setGraduationYear(2027);
        student2 = studentRepository.save(student2);

        existingAllocationCourse2 = courseTaRepository.save(new CourseTa(course2, student2));

        faculty1Token = jwtService.generateToken(new UserPrincipal(
                faculty1.getEmail(), faculty1.getFullName(), Role.FACULTY,
                faculty1.getEmployeeId(), faculty1.getTitle(), cse.getName(), null
        ));

        adminToken = jwtService.generateToken(new UserPrincipal(
                "admin@iiitb.ac.in", "System Admin", Role.ADMIN,
                null, "Administrator", "Administration", null
        ));
    }

    @Test
    void authResolutionMapsAdminFacultyAndRejectsUnknownEmail() {
        UserPrincipal admin = authService.resolveUserPrincipal("admin@iiitb.ac.in", "Admin User", null);
        assertThat(admin.role()).isEqualTo(Role.ADMIN);

        UserPrincipal faculty = authService.resolveUserPrincipal("faculty.anand@iiitb.ac.in", "Anand", null);
        assertThat(faculty.role()).isEqualTo(Role.FACULTY);
        assertThat(faculty.employeeId()).isEqualTo(faculty1.getEmployeeId());

        assertThatThrownBy(() -> authService.resolveUserPrincipal("stranger@gmail.com", "Stranger", null))
                .isInstanceOf(ForbiddenOperationException.class)
                .hasMessageContaining("403 Forbidden");
    }

    @Test
    void unauthenticatedAndInvalidTokenReturn401Json() throws Exception {
        mockMvc.perform(get("/api/faculty/courses"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"));

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message", containsString("Invalid")));
    }

    @Test
    void facultyHappyPathRegisterListFilterAndRemoveTa() throws Exception {
        // Faculty1 only sees course1 (CS513), not course2 (CS524)
        mockMvc.perform(get("/api/faculty/courses")
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].courseCode").value("CS513"));

        // Search students by roll number / name
        mockMvc.perform(get("/api/faculty/students")
                        .param("q", "Aarav")
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].rollNumber").value("MT2025001"));

        // Register TA for own course
        String payload = objectMapper.writeValueAsString(Map.of(
                "courseId", course1.getCourseId(),
                "studentId", student1.getStudentId()
        ));

        String createBody = mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.courseCode").value("CS513"))
                .andExpect(jsonPath("$.rollNumber").value("MT2025001"))
                .andReturn().getResponse().getContentAsString();

        Integer allocationId = objectMapper.readTree(createBody).get("id").asInt();

        // List & filter TAs
        mockMvc.perform(get("/api/faculty/tas")
                        .param("courseId", course1.getCourseId().toString())
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(allocationId));

        // Remove TA
        mockMvc.perform(delete("/api/faculty/tas/" + allocationId)
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", containsString("removed")));
    }

    @Test
    void facultyExceptionFlowsReturn409_403_404_400Never500() throws Exception {
        // Allocate student1 to course1 first
        courseTaRepository.save(new CourseTa(course1, student1));

        // 409 Conflict: duplicate TA allocation
        mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "courseId", course1.getCourseId(),
                                "studentId", student1.getStudentId()
                        ))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message", containsString("already registered as a TA")));

        // 403 Forbidden: faculty1 tries to allocate TA to course2 (taught by faculty2)
        mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "courseId", course2.getCourseId(),
                                "studentId", student1.getStudentId()
                        ))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message", containsString("not assigned to teach")));

        // 403 Forbidden: faculty1 tries to remove TA from course2
        mockMvc.perform(delete("/api/faculty/tas/" + existingAllocationCourse2.getId())
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        // 403 Forbidden: faculty1 tries to access Admin endpoint
        mockMvc.perform(get("/api/admin/courses")
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        // 404 Not Found: invalid courseId
        mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "courseId", 99999,
                                "studentId", student1.getStudentId()
                        ))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        // 404 Not Found: invalid studentId
        mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "courseId", course1.getCourseId(),
                                "studentId", 99999
                        ))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        // 404 Not Found: invalid course_ta.id
        mockMvc.perform(delete("/api/faculty/tas/99999")
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        // 400 Bad Request: missing fields
        mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        // 400 Bad Request: malformed JSON
        mockMvc.perform(post("/api/faculty/tas")
                        .header("Authorization", "Bearer " + faculty1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{bad-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        // 400 Bad Request: invalid path param type
        mockMvc.perform(delete("/api/faculty/tas/not-a-number")
                        .header("Authorization", "Bearer " + faculty1Token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void adminCanViewUniversityDataAndAssignUnassignCourses() throws Exception {
        mockMvc.perform(get("/api/admin/courses")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/admin/tas")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        // Assign faculty1 to course2
        String assignBody = mockMvc.perform(post("/api/admin/faculty-courses")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "facultyId", faculty1.getEmployeeId(),
                                "courseId", course2.getCourseId()
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.courseCode").value("CS524"))
                .andReturn().getResponse().getContentAsString();

        Integer mappingId = objectMapper.readTree(assignBody).get("id").asInt();

        // Duplicate assignment -> 409 Conflict
        mockMvc.perform(post("/api/admin/faculty-courses")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "facultyId", faculty1.getEmployeeId(),
                                "courseId", course2.getCourseId()
                        ))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // Unassign
        mockMvc.perform(delete("/api/admin/faculty-courses/" + mappingId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
