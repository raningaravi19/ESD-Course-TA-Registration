-- ============================================================================
-- Academic ERP - Use Case 2.4: Course TA Registration
-- Script 3: insert_data.sql
-- Purpose : Seed realistic Academic ERP sample data:
--           - 3 departments
--           - 4 faculty members (employees)
--           - 6 courses
--           - 6 faculty-course mappings
--           - 10 students
--           - 3 existing TA allocations
-- Note    : Update one of the faculty emails below to match your Google
--           Faculty test account before running, or add your faculty email.
-- ============================================================================

USE academic_erp;

-- 1. Departments (3 departments)
INSERT INTO departments (department_id, name, capacity) VALUES
    (1, 'Computer Science & Engineering', 60),
    (2, 'Electronics & Communication Engineering', 45),
    (3, 'Data Science & Artificial Intelligence', 40);

-- 2. Employees / Faculty (4 faculty members)
-- NOTE: Replace/add your Faculty Google email here so OAuth login maps to FACULTY role.
INSERT INTO employees (employee_id, first_name, last_name, email, title, photograph_path, department) VALUES
    (1, 'Anand', 'Sharma', 'faculty.anand@iiitb.ac.in', 'Professor', '/images/faculty/anand.jpg', 1),
    (2, 'Meera', 'Nair', 'faculty.meera@iiitb.ac.in', 'Associate Professor', '/images/faculty/meera.jpg', 1),
    (3, 'Vikram', 'Rao', 'faculty.vikram@iiitb.ac.in', 'Assistant Professor', '/images/faculty/vikram.jpg', 2),
    (4, 'Priya', 'Kulkarni', 'faculty.priya@iiitb.ac.in', 'Associate Professor', '/images/faculty/priya.jpg', 3);

-- 3. Courses (6 courses)
INSERT INTO courses (course_id, course_code, name, description, year, term, faculty, credits, capacity) VALUES
    (1, 'CS513', 'Enterprise Software Development', 'Full-stack enterprise architectures, Spring Boot, REST APIs, OAuth2, and relational database design.', 2026, 'Spring', 'Prof. Anand Sharma', 4, 120),
    (2, 'CS511', 'Algorithms & Complexity', 'Design and analysis of advanced algorithms, graph theory, NP-completeness, and approximation methods.', 2026, 'Spring', 'Prof. Anand Sharma', 4, 110),
    (3, 'CS524', 'Distributed Systems', 'Consensus protocols, replication, fault tolerance, Raft/Paxos, and cloud-scale storage engines.', 2026, 'Spring', 'Dr. Meera Nair', 4, 90),
    (4, 'EC502', 'VLSI System Design', 'CMOS logic design, static timing analysis, RTL synthesis, and physical layout verification.', 2026, 'Spring', 'Dr. Vikram Rao', 4, 75),
    (5, 'DS601', 'Machine Learning Foundations', 'Statistical learning theory, optimization, deep neural networks, and model evaluation.', 2026, 'Spring', 'Dr. Priya Kulkarni', 4, 130),
    (6, 'CS540', 'Database Management Systems', 'Query optimization, B+ trees, ACID transactions, concurrency control, and recovery protocols.', 2026, 'Fall', 'Dr. Meera Nair', 4, 100);

-- 4. Faculty-Courses Mappings (6 mappings)
-- Faculty 1 teaches CS513 & CS511
-- Faculty 2 teaches CS524 & CS540
-- Faculty 3 teaches EC502
-- Faculty 4 teaches DS601
INSERT INTO faculty_courses (id, faculty, course_id) VALUES
    (1, 1, 1),
    (2, 1, 2),
    (3, 2, 3),
    (4, 2, 6),
    (5, 3, 4),
    (6, 4, 5);

-- 5. Students (10 students)
INSERT INTO students (student_id, roll_number, first_name, last_name, email, photograph_path, cgpa, total_credits, graduation_year, domain, specialisation, placement_id) VALUES
    (1,  'MT2025001', 'Aarav',    'Patel',       'aarav.patel@iiitb.ac.in',     '/images/students/mt2025001.jpg', 9.42, 48, 2027, 1, 1, NULL),
    (2,  'MT2025002', 'Diya',     'Menon',       'diya.menon@iiitb.ac.in',      '/images/students/mt2025002.jpg', 9.18, 44, 2027, 1, 2, NULL),
    (3,  'MT2025003', 'Rohan',    'Deshmukh',    'rohan.deshmukh@iiitb.ac.in',  '/images/students/mt2025003.jpg', 8.85, 44, 2027, 1, 1, NULL),
    (4,  'MT2025004', 'Sneha',    'Iyer',        'sneha.iyer@iiitb.ac.in',      '/images/students/mt2025004.jpg', 9.61, 52, 2027, 3, 2, NULL),
    (5,  'IMT2023010','Karthik',  'Subramanian', 'karthik.s@iiitb.ac.in',       '/images/students/imt2023010.jpg',8.74, 88, 2028, 1, 1, NULL),
    (6,  'IMT2023014','Ananya',   'Verma',       'ananya.verma@iiitb.ac.in',    '/images/students/imt2023014.jpg',9.05, 84, 2028, 1, 2, NULL),
    (7,  'MT2025018', 'Siddharth','Joshi',       'siddharth.joshi@iiitb.ac.in', '/images/students/mt2025018.jpg', 8.39, 40, 2027, 2, 3, NULL),
    (8,  'MT2025022', 'Neha',     'Bansal',      'neha.bansal@iiitb.ac.in',     '/images/students/mt2025022.jpg', 9.12, 48, 2027, 3, 2, NULL),
    (9,  'IMT2023027','Kabir',    'Malhotra',    'kabir.malhotra@iiitb.ac.in',  '/images/students/imt2023027.jpg',8.60, 80, 2028, 2, 3, NULL),
    (10, 'MT2025031', 'Ishita',   'Bose',        'ishita.bose@iiitb.ac.in',     '/images/students/mt2025031.jpg', 9.33, 44, 2027, 1, 1, NULL);

-- 6. Existing Course TA Allocations (3 initial allocations)
INSERT INTO course_ta (id, course_id, student_id) VALUES
    (1, 1, 1), -- Aarav Patel is TA for CS513 (Prof. Anand Sharma)
    (2, 2, 2), -- Diya Menon is TA for CS511 (Prof. Anand Sharma)
    (3, 3, 4); -- Sneha Iyer is TA for CS524 (Dr. Meera Nair)
