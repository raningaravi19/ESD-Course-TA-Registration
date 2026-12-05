package com.academicerp.ta.repository;

import com.academicerp.ta.entity.CourseTa;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CourseTaRepository extends JpaRepository<CourseTa, Integer> {

    boolean existsByCourseCourseIdAndStudentStudentId(Integer courseId, Integer studentId);

    @Query("SELECT ct FROM CourseTa ct " +
           "JOIN FETCH ct.course c " +
           "JOIN FETCH ct.student s " +
           "WHERE ct.id = :id")
    Optional<CourseTa> findByIdWithDetails(@Param("id") Integer id);

    @Query("SELECT ct FROM CourseTa ct " +
           "JOIN FETCH ct.course c " +
           "JOIN FETCH ct.student s " +
           "WHERE c.courseId IN :courseIds " +
           "ORDER BY c.courseCode ASC, s.rollNumber ASC")
    List<CourseTa> findByCourseIdsWithDetails(@Param("courseIds") List<Integer> courseIds);

    @Query("SELECT ct FROM CourseTa ct " +
           "JOIN FETCH ct.course c " +
           "JOIN FETCH ct.student s " +
           "WHERE c.courseId = :courseId " +
           "ORDER BY s.rollNumber ASC")
    List<CourseTa> findByCourseIdWithDetails(@Param("courseId") Integer courseId);

    @Query("SELECT ct FROM CourseTa ct " +
           "JOIN FETCH ct.course c " +
           "JOIN FETCH ct.student s " +
           "ORDER BY c.courseCode ASC, s.rollNumber ASC")
    List<CourseTa> findAllWithDetails();
}
