
CREATE TABLE IF NOT EXISTS aircraft (
    id VARCHAR(255) PRIMARY KEY,
    registration_number VARCHAR(255),
    model VARCHAR(255),
    manufacturer VARCHAR(255),
    serial_number VARCHAR(255),
    manufacture_date DATE,
    total_flight_hours DOUBLE PRECISION,
    status VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS components (
    id VARCHAR(255) PRIMARY KEY,
    aircraft_id VARCHAR(255),
    component_name VARCHAR(255),
    serial_number VARCHAR(255),
    installation_date DATE,
    total_life_hours DOUBLE PRECISION,
    used_life_hours DOUBLE PRECISION,
    warning_threshold DOUBLE PRECISION,
    max_life_hours DOUBLE PRECISION,
    remaining_life_hours DOUBLE PRECISION,
    used_hours DOUBLE PRECISION,
    status VARCHAR(255),
    CONSTRAINT fk_components_aircraft
        FOREIGN KEY (aircraft_id) REFERENCES aircraft(id)
);

CREATE TABLE IF NOT EXISTS defect_reports (
    id VARCHAR(255) PRIMARY KEY,
    aircraft_id VARCHAR(255) NOT NULL,
    title VARCHAR(255),
    description TEXT,
    severity VARCHAR(255),
    reported_by VARCHAR(255),
    reported_date DATE,
    status VARCHAR(255),
    CONSTRAINT fk_defect_reports_aircraft
        FOREIGN KEY (aircraft_id) REFERENCES aircraft(id)
);

CREATE TABLE IF NOT EXISTS maintenance_work_orders (
    id VARCHAR(255) PRIMARY KEY,
    aircraft_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assigned_engineer VARCHAR(255),
    created_date DATE,
    start_date DATE,
    due_date DATE,
    actual_completion_date DATE,
    status VARCHAR(255),
    CONSTRAINT fk_work_orders_aircraft
        FOREIGN KEY (aircraft_id) REFERENCES aircraft(id)
);

CREATE TABLE IF NOT EXISTS inspection_records (
    id VARCHAR(255) PRIMARY KEY,
    work_order_id VARCHAR(255),
    aircraft_id VARCHAR(255),
    inspector_name VARCHAR(255),
    inspection_date DATE,
    remarks TEXT,
    approved BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_inspection_aircraft
        FOREIGN KEY (aircraft_id) REFERENCES aircraft(id),
    CONSTRAINT fk_inspection_work_order
        FOREIGN KEY (work_order_id) REFERENCES maintenance_work_orders(id)
);

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(30) NOT NULL,
    created_at TIMESTAMP
);
