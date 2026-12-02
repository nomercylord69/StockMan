package com.example.order_inventory_system.auth.dto;

import java.util.UUID;

public record AuthResponse(String token, String tokenType, long expiresInSeconds,
                           UUID userId, String fullName, String email, String role) {}
