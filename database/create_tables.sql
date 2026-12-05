-- ============================================================================
-- Academic ERP - Use Case 2.4: Course TA Registration
-- Script 1: create_tables.sql
-- Purpose : Create database and base tables with primary keys and column
--           constraints only (foreign keys & unique constraints are in alter_tables.sql).
-- ============================================================================

CREATE DATABASE IF NOT EXISTS academic_erp
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE academic_erp;

-- Drop existing tables in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS course_ta;
DROP TABLE IF EXISTS faculty_courses;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

-- 1. Departments
CREATE TABLE departments (
    department_id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL,
    PRIMARY KEY (department_id),
    CONSTRAINT chk_departments_capacity CHECK (capacity > 0)
) ENGINE=InnoDB;

-- 2. Employees (Faculty & Staff)
CREATE TABLE employees (
    employee_id INT NOT NULL AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    title VARCHAR(100) NULL,
    photograph_path VARCHAR(255) NULL,
    department INT NOT NULL,
    PRIMARY KEY (employee_id)
) ENGINE=InnoDB;

-- 3. Courses
CREATE TABLE courses (
    course_id INT NOT NULL AUTO_INCREMENT,
    course_code VARCHAR(30) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    year INT NOT NULL,
    term VARCHAR(30) NOT NULL,
    faculty VARCHAR(150) NULL,
    credits INT NOT NULL,
    capacity INT NOT NULL,
    PRIMARY KEY (course_id),
    CONSTRAINT chk_courses_credits CHECK (credits > 0),
    CONSTRAINT chk_courses_capacity CHECK (capacity > 0)
) ENGINE=InnoDB;

-- 4. Faculty-Courses Mapping
CREATE TABLE faculty_courses (
    id INT NOT NULL AUTO_INCREMENT,
    faculty INT NOT NULL,
    course_id INT NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- 5. Students
CREATE TABLE students (
    student_id INT NOT NULL AUTO_INCREMENT,
    roll_number VARCHAR(30) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    photograph_path VARCHAR(255) NULL,
    cgpa DECIMAL(4, 2) NOT NULL,
    total_credits INT NOT NULL DEFAULT 0,
    graduation_year INT NOT NULL,
    domain INT NULL,
    specialisation INT NULL,
    placement_id INT NULL,
    PRIMARY KEY (student_id),
    CONSTRAINT chk_students_cgpa CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
    CONSTRAINT chk_students_total_credits CHECK (total_credits >= 0)
) ENGINE=InnoDB;

-- 6. Course TA Allocations
CREATE TABLE course_ta (
    id INT NOT NULL AUTO_INCREMENT,
    course_id INT NOT NULL,
    student_id INT NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;
