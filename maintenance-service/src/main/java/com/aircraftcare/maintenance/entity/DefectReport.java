package com.aircraftcare.maintenance.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "defect_reports")
public class DefectReport {

    @Id
    private String id;

    @Column(name = "aircraft_id", nullable = false)
    private String aircraftId;

    private String title;

    private String description;

    private String severity;

    @Column(name = "reported_by")
    private String reportedBy;

    @Column(name = "reported_date")
    private LocalDate reportedDate;

    private String status;

    public DefectReport() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAircraftId() { return aircraftId; }
    public void setAircraftId(String aircraftId) { this.aircraftId = aircraftId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getReportedBy() { return reportedBy; }
    public void setReportedBy(String reportedBy) { this.reportedBy = reportedBy; }

    public LocalDate getReportedDate() { return reportedDate; }
    public void setReportedDate(LocalDate reportedDate) {
        this.reportedDate = reportedDate;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}