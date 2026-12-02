package com.example.order_inventory_system.inventory;

import com.example.order_inventory_system.inventory.dto.CreateInventoryRequest;
import com.example.order_inventory_system.inventory.dto.InventoryResponse;
import com.example.order_inventory_system.inventory.dto.StockAdjustmentRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/inventory")
@PreAuthorize("hasAnyRole('ADMIN','STAFF')")
public class InventoryController {
    private final InventoryService service;
    public InventoryController(InventoryService service) { this.service = service; }

    @PostMapping("/products/{productId}") @ResponseStatus(HttpStatus.CREATED)
    public InventoryResponse create(@PathVariable UUID productId, @Valid @RequestBody CreateInventoryRequest request) {
        return map(service.createInventory(productId, request.quantity(), request.reorderLevel()));
    }
    @GetMapping
    public List<InventoryResponse> all() { return service.getAllInventory().stream().map(this::map).toList(); }
    @GetMapping("/products/{productId}")
    public InventoryResponse byProduct(@PathVariable UUID productId) { return map(service.getInventoryByProductId(productId)); }
    @PatchMapping("/products/{productId}/stock/add")
    public InventoryResponse add(@PathVariable UUID productId, @Valid @RequestBody StockAdjustmentRequest request) {
        return map(service.addStock(productId, request.quantity()));
    }
    @PatchMapping("/products/{productId}/stock/reduce")
    public InventoryResponse reduce(@PathVariable UUID productId, @Valid @RequestBody StockAdjustmentRequest request) {
        return map(service.reduceStock(productId, request.quantity()));
    }
    @GetMapping("/low-stock")
    public List<InventoryResponse> lowStock() { return service.getLowStockProducts().stream().map(this::map).toList(); }

    private InventoryResponse map(Inventory i) {
        return new InventoryResponse(i.getId(), i.getProduct().getId(), i.getProduct().getName(),
                i.getProduct().getSku(), i.getQuantity(), i.getReorderLevel(),
                i.getQuantity() <= i.getReorderLevel(), i.getVersion(), i.getUpdatedAt());
    }
}
