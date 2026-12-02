package com.example.order_inventory_system.orders.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record CreateOrderRequest(@NotEmpty List<@Valid OrderLineRequest> items) {}
