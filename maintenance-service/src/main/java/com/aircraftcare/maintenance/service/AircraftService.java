
package com.aircraftcare.maintenance.service;

import com.aircraftcare.maintenance.entity.Aircraft;
import com.aircraftcare.maintenance.repository.AircraftRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AircraftService {

    private final AircraftRepository aircraftRepository;

    public AircraftService(AircraftRepository aircraftRepository) {
        this.aircraftRepository = aircraftRepository;
    }

    // CREATE: Add new aircraft
    public Aircraft saveAircraft(Aircraft aircraft) {
        return aircraftRepository.save(aircraft);
    }

    // READ: Get all aircraft
    public List<Aircraft> getAllAircraft() {
        return aircraftRepository.findAll();
    }

    // READ: Get aircraft by ID
    public Aircraft getAircraftById(String id) {
        return aircraftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Aircraft not found: " + id));
    }

    // UPDATE: Update existing aircraft
    public Aircraft updateAircraft(String id, Aircraft updatedAircraft) {

        Aircraft existingAircraft = getAircraftById(id);

        existingAircraft.setRegistrationNumber(updatedAircraft.getRegistrationNumber());
        existingAircraft.setModel(updatedAircraft.getModel());
        existingAircraft.setManufacturer(updatedAircraft.getManufacturer());
        existingAircraft.setSerialNumber(updatedAircraft.getSerialNumber());
        existingAircraft.setManufactureDate(updatedAircraft.getManufactureDate());
        existingAircraft.setTotalFlightHours(updatedAircraft.getTotalFlightHours());
        existingAircraft.setStatus(updatedAircraft.getStatus());

        return aircraftRepository.save(existingAircraft);
    }

    // DELETE: Remove aircraft
    public void deleteAircraft(String id) {
        Aircraft aircraft = getAircraftById(id);
        aircraftRepository.delete(aircraft);
    }
}
