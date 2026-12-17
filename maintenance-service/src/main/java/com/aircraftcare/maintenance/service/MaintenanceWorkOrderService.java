
package com.aircraftcare.maintenance.service;

import com.aircraftcare.maintenance.entity.MaintenanceWorkOrder;
import com.aircraftcare.maintenance.entity.Aircraft;
import com.aircraftcare.maintenance.repository.MaintenanceWorkOrderRepository;
import com.aircraftcare.maintenance.repository.AircraftRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class MaintenanceWorkOrderService {

    private final MaintenanceWorkOrderRepository repository;
    private final AircraftRepository aircraftRepository;

    public MaintenanceWorkOrderService(
            MaintenanceWorkOrderRepository repository,
            AircraftRepository aircraftRepository) {
        this.repository = repository;
        this.aircraftRepository = aircraftRepository;
    }

    // Create work order
    @Transactional
    public MaintenanceWorkOrder createWorkOrder(
            MaintenanceWorkOrder workOrder) {

        MaintenanceWorkOrder saved = repository.save(workOrder);
        syncAircraftStatus(saved.getAircraftId());

        return saved;
    }

    // Get all work orders
    public List<MaintenanceWorkOrder> getAllWorkOrders() {
        return repository.findAll();
    }

    // Get work order by ID
    public Optional<MaintenanceWorkOrder> getWorkOrderById(String id) {
        return repository.findById(id);
    }

    // Update work order
    @Transactional
    public MaintenanceWorkOrder updateWorkOrder(
            String id, MaintenanceWorkOrder updatedWorkOrder) {

        MaintenanceWorkOrder existing =
                repository.findById(id).orElseThrow(
                        () -> new RuntimeException("Work order not found"));

        String oldAircraftId = existing.getAircraftId();

        existing.setAircraftId(updatedWorkOrder.getAircraftId());
        existing.setTitle(updatedWorkOrder.getTitle());
        existing.setDescription(updatedWorkOrder.getDescription());
        existing.setAssignedEngineer(updatedWorkOrder.getAssignedEngineer());
        existing.setCreatedDate(updatedWorkOrder.getCreatedDate());
        existing.setStartDate(updatedWorkOrder.getStartDate());
        existing.setDueDate(updatedWorkOrder.getDueDate());
        existing.setActualCompletionDate(
                updatedWorkOrder.getActualCompletionDate());
        existing.setStatus(updatedWorkOrder.getStatus());

        MaintenanceWorkOrder saved = repository.save(existing);

        syncAircraftStatus(oldAircraftId);
        syncAircraftStatus(saved.getAircraftId());

        return saved;
    }

    // Delete work order
    @Transactional
    public void deleteWorkOrder(String id) {

        MaintenanceWorkOrder workOrder =
                repository.findById(id).orElseThrow(
                        () -> new RuntimeException("Work order not found"));

        String aircraftId = workOrder.getAircraftId();

        repository.deleteById(id);

        syncAircraftStatus(aircraftId);
    }

    // Automatically synchronize aircraft maintenance status
    private void syncAircraftStatus(String aircraftId) {

        Aircraft aircraft = aircraftRepository.findById(aircraftId)
                .orElseThrow(() -> new RuntimeException("Aircraft not found"));

        List<MaintenanceWorkOrder> orders =
                repository.findByAircraftId(aircraftId);

        boolean hasActiveMaintenance = orders.stream()
                .anyMatch(order ->
                        "OPEN".equalsIgnoreCase(order.getStatus())
                        || "IN_PROGRESS".equalsIgnoreCase(order.getStatus()));

        if (hasActiveMaintenance) {
            aircraft.setStatus("MAINTENANCE");
        } else if ("MAINTENANCE".equalsIgnoreCase(aircraft.getStatus())) {
            aircraft.setStatus("READY");
        }

        aircraftRepository.save(aircraft);
    }
}
