
package com.aircraftcare.maintenance.controller;

import com.aircraftcare.maintenance.entity.InspectionRecord;
import com.aircraftcare.maintenance.service.InspectionRecordService;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/inspections")
@CrossOrigin(origins = "*")
public class InspectionRecordController {

    private final InspectionRecordService service;

    public InspectionRecordController(InspectionRecordService service) {
        this.service = service;
    }

    // GET all inspection records
    @GetMapping
    public List<InspectionRecord> getAllInspections() {
        return service.getAllInspections();
    }

    // GET inspection by ID
    @GetMapping("/{id}")
    public Optional<InspectionRecord> getInspectionById(
            @PathVariable String id) {
        return service.getInspectionById(id);
    }

    // CREATE inspection record
    @PostMapping
    public InspectionRecord createInspection(
            @RequestBody InspectionRecord inspection) {
        return service.createInspection(inspection);
    }

    // UPDATE inspection record
    @PutMapping("/{id}")
    public InspectionRecord updateInspection(
            @PathVariable String id,
            @RequestBody InspectionRecord inspection) {
        return service.updateInspection(id, inspection);
    }

    // DELETE inspection record
    @DeleteMapping("/{id}")
    public void deleteInspection(@PathVariable String id) {
        service.deleteInspection(id);
    }
}
