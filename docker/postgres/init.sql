-- SignalMesh PostgreSQL Initialization Script
-- Runs automatically when PostgreSQL container starts for the first time

-- Enable TimescaleDB extension
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- Create signalmesh database (if not exists)
SELECT 'CREATE DATABASE signalmesh'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'signalmesh')\gexec

-- Connect to signalmesh database
\c signalmesh

-- Enable TimescaleDB extension in signalmesh database
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- Create UUID extension for generating IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Info message
SELECT 'SignalMesh database initialized successfully with TimescaleDB extension' AS status;
