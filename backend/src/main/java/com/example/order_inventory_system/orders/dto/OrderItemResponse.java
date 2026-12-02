package com.example.order_inventory_system.orders.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemResponse(UUID productId, String productName, String sku,
                                int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {}
