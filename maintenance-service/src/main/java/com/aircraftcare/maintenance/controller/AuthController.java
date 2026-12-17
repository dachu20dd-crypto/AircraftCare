
package com.aircraftcare.maintenance.controller;

import com.aircraftcare.maintenance.dto.LoginRequest;
import com.aircraftcare.maintenance.dto.LoginResponse;
import com.aircraftcare.maintenance.entity.User;
import com.aircraftcare.maintenance.service.AuthenticationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthenticationService authenticationService;

    public AuthController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {

        try {
            User user = authenticationService.authenticate(
                request.getUsername(),
                request.getPassword()
            );

            return new LoginResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole()
            );

        } catch (RuntimeException ex) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid username or password"
            );
        }
    }
}
