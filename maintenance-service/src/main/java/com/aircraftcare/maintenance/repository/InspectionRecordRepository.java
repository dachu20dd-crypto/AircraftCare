
package com.aircraftcare.maintenance.repository;

import com.aircraftcare.maintenance.entity.InspectionRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InspectionRecordRepository
        extends JpaRepository<InspectionRecord, String> {
}
