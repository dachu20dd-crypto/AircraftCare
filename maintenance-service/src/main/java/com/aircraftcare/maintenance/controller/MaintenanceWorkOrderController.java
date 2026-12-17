
package com.aircraftcare.maintenance.controller;

import com.aircraftcare.maintenance.entity.MaintenanceWorkOrder;
import com.aircraftcare.maintenance.service.MaintenanceWorkOrderService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/work-orders")
@CrossOrigin(origins = "http://localhost:5173")
public class MaintenanceWorkOrderController {

    private final MaintenanceWorkOrderService service;

    public MaintenanceWorkOrderController(
            MaintenanceWorkOrderService service) {
        this.service = service;
    }

    // GET all work orders
    @GetMapping
    public List<MaintenanceWorkOrder> getAllWorkOrders() {
        return service.getAllWorkOrders();
    }

    // GET work order by ID
    @GetMapping("/{id}")
    public MaintenanceWorkOrder getWorkOrderById(@PathVariable String id) {
        return service.getWorkOrderById(id)
                .orElseThrow(() -> new RuntimeException("Work order not found"));
    }

    // POST create work order
    @PostMapping
    public MaintenanceWorkOrder createWorkOrder(
            @RequestBody MaintenanceWorkOrder workOrder) {
        return service.createWorkOrder(workOrder);
    }

    // PUT update work order
    @PutMapping("/{id}")
    public MaintenanceWorkOrder updateWorkOrder(
            @PathVariable String id,
            @RequestBody MaintenanceWorkOrder workOrder) {
        return service.updateWorkOrder(id, workOrder);
    }

    // DELETE work order
    @DeleteMapping("/{id}")
    public void deleteWorkOrder(@PathVariable String id) {
        service.deleteWorkOrder(id);
    }
}
