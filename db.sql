CREATE DATABASE leave_db;
USE leave_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE,
  password VARCHAR(255),
  role ENUM('employee', 'manager') DEFAULT 'employee',
  balance_vacation DECIMAL(5,2) DEFAULT 20.00,
  balance_sick DECIMAL(5,2) DEFAULT 10.00
);

CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  type ENUM('vacation', 'sick'),
  start_date DATE,
  end_date DATE,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  manager_comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Sample data
INSERT INTO users (username, password, role) VALUES 
('emp1', 'hashedpass1', 'employee'),
('manager1', 'hashedpass2', 'manager');
