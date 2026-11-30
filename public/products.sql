
CREATE DATABASE IF NOT EXISTS crud;

USE crud;

CREATE TABLE IF NOT EXISTS products (
    id INT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci;

INSERT INTO products (title, description, price) VALUES
('Laptop Basic', 'Entry-level laptop for everyday tasks.', 499.99),
('Smartphone X', 'High-performance smartphone with 128GB storage.', 799.00),
('Bluetooth Headphones', 'Wireless headphones with noise reduction.', 129.50),
('Gaming Keyboard', 'Mechanical keyboard with RGB lighting.', 69.90),
('Office Chair', 'Ergonomic chair suitable for long work sessions.', 149.00);