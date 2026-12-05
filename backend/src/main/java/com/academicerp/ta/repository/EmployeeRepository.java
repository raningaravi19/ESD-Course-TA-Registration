package com.academicerp.ta.repository;

import com.academicerp.ta.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Integer> {

    @Query("SELECT e FROM Employee e JOIN FETCH e.department WHERE LOWER(e.email) = LOWER(:email)")
    Optional<Employee> findByEmailIgnoreCaseWithDepartment(@Param("email") String email);

    Optional<Employee> findByEmailIgnoreCase(String email);

    @Query("SELECT e FROM Employee e JOIN FETCH e.department ORDER BY e.firstName ASC, e.lastName ASC")
    List<Employee> findAllWithDepartment();
}
