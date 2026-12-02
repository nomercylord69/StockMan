package com.example.order_inventory_system.orders.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record OrderLineRequest(@NotNull UUID productId, @NotNull @Min(1) Integer quantity) {}
