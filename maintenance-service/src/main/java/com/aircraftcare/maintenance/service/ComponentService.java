
package com.aircraftcare.maintenance.service;

import com.aircraftcare.maintenance.entity.Component;
import com.aircraftcare.maintenance.repository.ComponentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComponentService {

    private final ComponentRepository componentRepository;

    public ComponentService(ComponentRepository componentRepository) {
        this.componentRepository = componentRepository;
    }

    // GET all components
    public List<Component> getAllComponents() {
        return componentRepository.findAll();
    }

    // GET component by ID
    public Component getComponentById(String id) {
        return componentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Component not found: " + id));
    }

    // POST new component
    public Component saveComponent(Component component) {
        return componentRepository.save(component);
    }

    // PUT update component
    public Component updateComponent(String id, Component updatedComponent) {
        Component existing = getComponentById(id);

        existing.setAircraftId(updatedComponent.getAircraftId());
        existing.setComponentName(updatedComponent.getComponentName());
        existing.setSerialNumber(updatedComponent.getSerialNumber());
        existing.setInstallationDate(updatedComponent.getInstallationDate());
        existing.setTotalLifeHours(updatedComponent.getTotalLifeHours());
        existing.setUsedLifeHours(updatedComponent.getUsedLifeHours());
        existing.setWarningThreshold(updatedComponent.getWarningThreshold());
        existing.setMaxLifeHours(updatedComponent.getMaxLifeHours());
        existing.setRemainingLifeHours(updatedComponent.getRemainingLifeHours());
        existing.setUsedHours(updatedComponent.getUsedHours());
        existing.setStatus(updatedComponent.getStatus());

        return componentRepository.save(existing);
    }

    // DELETE component
    public void deleteComponent(String id) {
        componentRepository.deleteById(id);
    }
}
