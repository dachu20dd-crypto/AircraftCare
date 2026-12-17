
package com.aircraftcare.maintenance.repository;

import com.aircraftcare.maintenance.entity.Aircraft;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AircraftRepository extends JpaRepository<Aircraft, String> {
}
