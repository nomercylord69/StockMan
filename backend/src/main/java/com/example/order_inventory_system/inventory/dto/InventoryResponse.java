package com.example.order_inventory_system.inventory.dto;

import java.time.Instant;
import java.util.UUID;

public record InventoryResponse(UUID id, UUID productId, String productName, String sku,
                                int quantity, int reorderLevel, boolean lowStock,
                                long version, Instant updatedAt) {}
