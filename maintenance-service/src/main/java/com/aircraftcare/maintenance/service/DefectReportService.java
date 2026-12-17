package com.aircraftcare.maintenance.service;

import com.aircraftcare.maintenance.entity.DefectReport;
import com.aircraftcare.maintenance.repository.DefectReportRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DefectReportService {

    private final DefectReportRepository repository;

    public DefectReportService(DefectReportRepository repository) {
        this.repository = repository;
    }

    public List<DefectReport> getAll() {
        return repository.findAll();
    }

    public DefectReport getById(String id) {
        return repository.findById(id).orElse(null);
    }

    public DefectReport create(DefectReport report) {
        if (report.getId() == null || report.getId().isBlank()) {
            report.setId("DEF-" + System.currentTimeMillis());
        }

        if (report.getStatus() == null || report.getStatus().isBlank()) {
            report.setStatus("OPEN");
        }

        return repository.save(report);
    }

    public DefectReport update(String id, DefectReport report) {
        report.setId(id);
        return repository.save(report);
    }

    public void delete(String id) {
        repository.deleteById(id);
    }
}