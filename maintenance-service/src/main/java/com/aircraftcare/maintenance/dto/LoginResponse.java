
package com.aircraftcare.maintenance.dto;

public class LoginResponse {

    private String id;
    private String username;
    private String email;
    private String role;

    public LoginResponse(String id, String username,
                         String email, String role) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.role = role;
    }

    public String getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }
}
