package com.example.order_inventory_system.orders.dto;

import com.example.order_inventory_system.orders.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderResponse(UUID id, String customerEmail, OrderStatus status,
                            BigDecimal totalAmount, Instant createdAt,
                            List<OrderItemResponse> items) {}
