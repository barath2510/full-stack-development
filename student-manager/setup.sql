CREATE DATABASE IF NOT EXISTS student_manager CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS 'student_app'@'localhost' IDENTIFIED BY 'local_demo_4539';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE ON student_manager.* TO 'student_app'@'localhost';
