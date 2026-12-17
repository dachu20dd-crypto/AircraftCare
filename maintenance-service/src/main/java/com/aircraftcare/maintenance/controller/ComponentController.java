
package com.aircraftcare.maintenance.controller;

import com.aircraftcare.maintenance.entity.Component;
import com.aircraftcare.maintenance.service.ComponentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/components")
@CrossOrigin(origins = "http://localhost:5173")
public class ComponentController {

    private final ComponentService componentService;

    public ComponentController(ComponentService componentService) {
        this.componentService = componentService;
    }

    @GetMapping
    public List<Component> getAllComponents() {
        return componentService.getAllComponents();
    }

    @GetMapping("/{id}")
    public Component getComponentById(@PathVariable String id) {
        return componentService.getComponentById(id);
    }

    @PostMapping
    public Component addComponent(@RequestBody Component component) {
        return componentService.saveComponent(component);
    }

    @PutMapping("/{id}")
    public Component updateComponent(
            @PathVariable String id,
            @RequestBody Component component) {
        return componentService.updateComponent(id, component);
    }

    @DeleteMapping("/{id}")
    public void deleteComponent(@PathVariable String id) {
        componentService.deleteComponent(id);
    }
}
