package com.aircraftcare.maintenance.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHashGenerator {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        System.out.println("ADMIN: " +
                encoder.encode("Admin@123"));

        System.out.println("ENGINEER: " +
                encoder.encode("Eng@123"));

        System.out.println("INSPECTOR: " +
                encoder.encode("Inspect@123"));

        System.out.println("OPERATIONS: " +
                encoder.encode("Ops@123"));
    }
}