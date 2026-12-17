
package com.aircraftcare.maintenance.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "components")
public class Component {

    @Id
    @Column(name = "id")
    private String id;

    @Column(name = "aircraft_id")
    private String aircraftId;

    @Column(name = "component_name")
    private String componentName;

    @Column(name = "serial_number")
    private String serialNumber;

    @Column(name = "installation_date")
    private LocalDate installationDate;

    @Column(name = "total_life_hours")
    private double totalLifeHours;

    @Column(name = "used_life_hours")
    private double usedLifeHours;

    @Column(name = "warning_threshold")
    private double warningThreshold;

    @Column(name = "max_life_hours")
    private double maxLifeHours;

    @Column(name = "remaining_life_hours")
    private double remainingLifeHours;

    @Column(name = "used_hours")
    private double usedHours;

    @Column(name = "status")
    private String status;

    public Component() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAircraftId() {
        return aircraftId;
    }

    public void setAircraftId(String aircraftId) {
        this.aircraftId = aircraftId;
    }

    public String getComponentName() {
        return componentName;
    }

    public void setComponentName(String componentName) {
        this.componentName = componentName;
    }

    public String getSerialNumber() {
        return serialNumber;
    }

    public void setSerialNumber(String serialNumber) {
        this.serialNumber = serialNumber;
    }

    public LocalDate getInstallationDate() {
        return installationDate;
    }

    public void setInstallationDate(LocalDate installationDate) {
        this.installationDate = installationDate;
    }

    public double getTotalLifeHours() {
        return totalLifeHours;
    }

    public void setTotalLifeHours(double totalLifeHours) {
        this.totalLifeHours = totalLifeHours;
    }

    public double getUsedLifeHours() {
        return usedLifeHours;
    }

    public void setUsedLifeHours(double usedLifeHours) {
        this.usedLifeHours = usedLifeHours;
    }

    public double getWarningThreshold() {
        return warningThreshold;
    }

    public void setWarningThreshold(double warningThreshold) {
        this.warningThreshold = warningThreshold;
    }

    public double getMaxLifeHours() {
        return maxLifeHours;
    }

    public void setMaxLifeHours(double maxLifeHours) {
        this.maxLifeHours = maxLifeHours;
    }

    public double getRemainingLifeHours() {
        return remainingLifeHours;
    }

    public void setRemainingLifeHours(double remainingLifeHours) {
        this.remainingLifeHours = remainingLifeHours;
    }

    public double getUsedHours() {
        return usedHours;
    }

    public void setUsedHours(double usedHours) {
        this.usedHours = usedHours;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
