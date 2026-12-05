package com.academicerp.ta.repository;

import com.academicerp.ta.entity.FacultyCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FacultyCourseRepository extends JpaRepository<FacultyCourse, Integer> {

    @Query("SELECT fc FROM FacultyCourse fc " +
           "JOIN FETCH fc.faculty f " +
           "JOIN FETCH f.department " +
           "JOIN FETCH fc.course c " +
           "WHERE f.employeeId = :facultyId " +
           "ORDER BY c.courseCode ASC")
    List<FacultyCourse> findByFacultyEmployeeIdWithDetails(@Param("facultyId") Integer facultyId);

    @Query("SELECT fc FROM FacultyCourse fc " +
           "JOIN FETCH fc.faculty f " +
           "JOIN FETCH f.department " +
           "JOIN FETCH fc.course c " +
           "ORDER BY c.courseCode ASC, f.firstName ASC")
    List<FacultyCourse> findAllWithDetails();

    boolean existsByFacultyEmployeeIdAndCourseCourseId(Integer facultyId, Integer courseId);

    @Query("SELECT fc.course.courseId FROM FacultyCourse fc WHERE fc.faculty.employeeId = :facultyId")
    List<Integer> findCourseIdsByFacultyId(@Param("facultyId") Integer facultyId);
}
