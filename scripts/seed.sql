CREATE DATABASE IF NOT EXISTS user_directory;
USE user_directory;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  company_name VARCHAR(150) NOT NULL,
  role VARCHAR(150) NOT NULL,
  country VARCHAR(100) NOT NULL
);

INSERT INTO users (first_name, last_name, company_name, role, country) VALUES
  ('Emily', 'Johnson', 'Novatech', 'UX Designer', 'United States'),
  ('Rahul', 'Mehta', 'GlobalSoft', 'Solutions Architect', 'India'),
  ('Sofia', 'Martinez', 'Cloudify', 'DevOps Engineer', 'Spain'),
  ('Akira', 'Tanaka', 'NextWave', 'Product Manager', 'Japan'),
  ('Liam', 'O\'Connor', 'DataSphere', 'Data Analyst', 'Ireland')
ON DUPLICATE KEY UPDATE
  first_name = VALUES(first_name),
  last_name = VALUES(last_name),
  company_name = VALUES(company_name),
  role = VALUES(role),
  country = VALUES(country);

