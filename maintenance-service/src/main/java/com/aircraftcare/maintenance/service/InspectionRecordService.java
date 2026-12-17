
package com.aircraftcare.maintenance.service;

import com.aircraftcare.maintenance.entity.InspectionRecord;
import com.aircraftcare.maintenance.repository.InspectionRecordRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class InspectionRecordService {

    private final InspectionRecordRepository repository;

    public InspectionRecordService(InspectionRecordRepository repository) {
        this.repository = repository;
    }

    // Get all inspection records
    public List<InspectionRecord> getAllInspections() {
        return repository.findAll();
    }

    // Get inspection by ID
    public Optional<InspectionRecord> getInspectionById(String id) {
        return repository.findById(id);
    }

    // Create inspection record
    public InspectionRecord createInspection(InspectionRecord inspection) {
        return repository.save(inspection);
    }

    // Update inspection record
    public InspectionRecord updateInspection(
            String id,
            InspectionRecord inspection) {

        inspection.setId(id);
        return repository.save(inspection);
    }

    // Delete inspection record
    public void deleteInspection(String id) {
        repository.deleteById(id);
    }
}
