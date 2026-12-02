package com.example.order_inventory_system.dashboard;

public record DashboardSummary(long activeProducts, long unitsInStock,
                               long lowStockItems, long openOrders) {}
