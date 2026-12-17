package com.aircraftcare.maintenance.controller;

import com.aircraftcare.maintenance.entity.DefectReport;
import com.aircraftcare.maintenance.service.DefectReportService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/defects")
@CrossOrigin(origins = "http://localhost:5173")
public class DefectReportController {

    private final DefectReportService service;

    public DefectReportController(DefectReportService service) {
        this.service = service;
    }

    @GetMapping
    public List<DefectReport> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public DefectReport getById(@PathVariable String id) {
        return service.getById(id);
    }

    @PostMapping
    public DefectReport create(@RequestBody DefectReport report) {
        return service.create(report);
    }

    @PutMapping("/{id}")
    public DefectReport update(
            @PathVariable String id,
            @RequestBody DefectReport report) {
        return service.update(id, report);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}