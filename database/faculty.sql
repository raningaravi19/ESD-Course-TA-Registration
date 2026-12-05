USE academic_erp;
UPDATE employees
SET email = 'raningaravi109@gmail.com'
WHERE employee_id = 1;

SELECT employee_id, first_name, last_name, email FROM employees;