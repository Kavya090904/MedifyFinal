-- Database Schema for Medify Authentication
-- Run this in your PostgreSQL database

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DROP TYPE IF EXISTS user_role CASCADE;
CREATE TYPE user_role AS ENUM (
  'student', 'counselor', 'receptionist', 'pharmacist', 'accountant', 'hod', 'admin'
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  department VARCHAR(100),
  student_id VARCHAR(50),
  mobile_number VARCHAR(20),
  yearly_balance DECIMAL(10, 2) DEFAULT 10000.00,
  assigned_counselor_id UUID REFERENCES users(id),
  must_change_password BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for authentication
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Initial Admin (Password: admin123 - change this immediately)
-- Note: You should hash this password before inserting in production
-- INSERT INTO users (full_name, email, password_hash, role) 
-- VALUES ('System Admin', 'admin@medify.com', 'hashed_admin_password_here', 'admin');
