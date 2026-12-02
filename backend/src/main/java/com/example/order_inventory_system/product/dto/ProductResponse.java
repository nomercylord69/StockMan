package com.example.order_inventory_system.product.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ProductResponse(UUID id, String name, String description, String sku,
                              BigDecimal price, boolean active, Instant createdAt) {}
