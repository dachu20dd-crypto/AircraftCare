
package com.aircraftcare.maintenance.controller;

import com.aircraftcare.maintenance.entity.Aircraft;
import com.aircraftcare.maintenance.service.AircraftService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/aircraft")
@CrossOrigin(origins = "http://localhost:5173")
public class AircraftController {

    private final AircraftService aircraftService;

    public AircraftController(AircraftService aircraftService) {
        this.aircraftService = aircraftService;
    }

    // CREATE: Add new aircraft
    @PostMapping
    public Aircraft createAircraft(@RequestBody Aircraft aircraft) {
        return aircraftService.saveAircraft(aircraft);
    }

    // READ: Get all aircraft
    @GetMapping
    public List<Aircraft> getAllAircraft() {
        return aircraftService.getAllAircraft();
    }

    // READ: Get aircraft by ID
    @GetMapping("/{id}")
    public Aircraft getAircraftById(@PathVariable String id) {
        return aircraftService.getAircraftById(id);
    }

    // UPDATE: Update aircraft
    @PutMapping("/{id}")
    public Aircraft updateAircraft(
            @PathVariable String id,
            @RequestBody Aircraft aircraft) {

        return aircraftService.updateAircraft(id, aircraft);
    }

    // DELETE: Delete aircraft
    @DeleteMapping("/{id}")
    public String deleteAircraft(@PathVariable String id) {
        aircraftService.deleteAircraft(id);
        return "Aircraft " + id + " deleted successfully";
    }
}
