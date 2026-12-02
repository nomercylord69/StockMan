package com.example.order_inventory_system.dashboard;

import com.example.order_inventory_system.inventory.InventoryRepository;
import com.example.order_inventory_system.orders.OrderRepository;
import com.example.order_inventory_system.orders.OrderStatus;
import com.example.order_inventory_system.product.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private final ProductRepository products;
    private final InventoryRepository inventory;
    private final OrderRepository orders;
    public DashboardService(ProductRepository products, InventoryRepository inventory, OrderRepository orders) {
        this.products = products; this.inventory = inventory; this.orders = orders;
    }
    @Transactional(readOnly = true)
    public DashboardSummary summary() {
        return new DashboardSummary(products.countByActiveTrue(), inventory.totalUnitsInStock(),
                inventory.findLowStockItems().size(), orders.countByStatus(OrderStatus.PLACED));
    }
}
