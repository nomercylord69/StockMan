package com.example.order_inventory_system.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements CommandLineRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    @Value("${STOCKMAN_ADMIN_EMAIL:}") private String adminEmail;
    @Value("${STOCKMAN_ADMIN_PASSWORD:}") private String adminPassword;
    @Value("${STOCKMAN_ADMIN_NAME:StockMan Admin}") private String adminName;

    public AdminBootstrap(UserRepository users, PasswordEncoder encoder) {
        this.users = users; this.encoder = encoder;
    }
    @Override public void run(String... args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.length() < 12) return;
        if (!users.existsByEmailIgnoreCase(adminEmail)) {
            users.save(new AppUser(adminName, adminEmail, encoder.encode(adminPassword), Role.ADMIN));
        }
    }
}
