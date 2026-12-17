
package com.aircraftcare.maintenance.repository;

import com.aircraftcare.maintenance.entity.MaintenanceWorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceWorkOrderRepository
        extends JpaRepository<MaintenanceWorkOrder, String> {

    // Find all maintenance work orders for a specific aircraft
    List<MaintenanceWorkOrder> findByAircraftId(String aircraftId);
}
