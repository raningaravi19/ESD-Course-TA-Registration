package com.academicerp.ta.repository;

import com.academicerp.ta.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Integer> {

    List<Course> findAllByOrderByCourseCodeAsc();
}
