package com.academicerp.ta.repository;

import com.academicerp.ta.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Integer> {

    @Query("SELECT s FROM Student s WHERE " +
           ":q IS NULL OR :q = '' OR " +
           "LOWER(s.rollNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(s.firstName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(s.lastName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(CONCAT(s.firstName, ' ', s.lastName)) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(s.email) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY s.rollNumber ASC")
    List<Student> searchStudents(@Param("q") String query);
}
