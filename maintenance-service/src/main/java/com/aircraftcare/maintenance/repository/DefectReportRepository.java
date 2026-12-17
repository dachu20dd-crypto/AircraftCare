package com.aircraftcare.maintenance.repository;

import com.aircraftcare.maintenance.entity.DefectReport;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DefectReportRepository
        extends JpaRepository<DefectReport, String> {
}