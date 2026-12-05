-- ============================================================================
-- Academic ERP - Use Case 2.4: Course TA Registration
-- Script 2: alter_tables.sql
-- Purpose : Add all UNIQUE constraints and FOREIGN KEY constraints.
-- ============================================================================

USE academic_erp;

-- Unique constraints on employees, courses, students, and join tables
ALTER TABLE employees
    ADD CONSTRAINT uq_employees_email UNIQUE (email);

ALTER TABLE courses
    ADD CONSTRAINT uq_courses_course_code UNIQUE (course_code);

ALTER TABLE students
    ADD CONSTRAINT uq_students_roll_number UNIQUE (roll_number),
    ADD CONSTRAINT uq_students_email UNIQUE (email);

ALTER TABLE faculty_courses
    ADD CONSTRAINT uq_faculty_courses_faculty_course UNIQUE (faculty, course_id);

ALTER TABLE course_ta
    ADD CONSTRAINT uq_course_ta_course_student UNIQUE (course_id, student_id);

-- Foreign key constraints
ALTER TABLE employees
    ADD CONSTRAINT fk_employees_department
        FOREIGN KEY (department) REFERENCES departments (department_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT;

ALTER TABLE faculty_courses
    ADD CONSTRAINT fk_faculty_courses_faculty
        FOREIGN KEY (faculty) REFERENCES employees (employee_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    ADD CONSTRAINT fk_faculty_courses_course
        FOREIGN KEY (course_id) REFERENCES courses (course_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE;

ALTER TABLE course_ta
    ADD CONSTRAINT fk_course_ta_course
        FOREIGN KEY (course_id) REFERENCES courses (course_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    ADD CONSTRAINT fk_course_ta_student
        FOREIGN KEY (student_id) REFERENCES students (student_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE;
