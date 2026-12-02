package com.example.order_inventory_system.inventory;

import com.example.order_inventory_system.common.NotFoundException;
import com.example.order_inventory_system.inventory.exception.InventoryAlreadyExistsException;
import com.example.order_inventory_system.inventory.exception.InventoryNotFoundException;
import com.example.order_inventory_system.inventory.exception.InsufficientStockException;
import com.example.order_inventory_system.product.Product;
import com.example.order_inventory_system.product.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
public class InventoryService {
    private final InventoryRepository inventories;
    private final ProductRepository products;
    public InventoryService(InventoryRepository inventories, ProductRepository products) {
        this.inventories = inventories; this.products = products;
    }

    @Transactional
    public Inventory createInventory(UUID productId, int quantity, int reorderLevel) {
        if (quantity < 0 || reorderLevel < 0) throw new IllegalArgumentException("Quantity and reorder level must be zero or greater.");
        Product product = products.findById(productId).filter(Product::isActive)
                .orElseThrow(() -> new NotFoundException("Active product not found: " + productId));
        if (inventories.findByProduct_Id(productId).isPresent())
            throw new InventoryAlreadyExistsException("Inventory already exists for product " + productId);
        return inventories.save(new Inventory(product, quantity, reorderLevel));
    }

    @Transactional(readOnly = true)
    public Inventory getInventoryByProductId(UUID productId) {
        return inventories.findByProduct_Id(productId)
                .orElseThrow(() -> new InventoryNotFoundException("Inventory not found for product " + productId));
    }

    @Transactional
    public Inventory addStock(UUID productId, int amount) {
        if (amount <= 0) throw new IllegalArgumentException("Stock adjustment must be greater than zero.");
        Inventory inventory = lockInventory(productId);
        try { inventory.setQuantity(Math.addExact(inventory.getQuantity(), amount)); }
        catch (ArithmeticException ex) { throw new IllegalArgumentException("Stock quantity exceeds the supported range."); }
        return inventories.save(inventory);
    }

    @Transactional
    public Inventory reduceStock(UUID productId, int amount) {
        if (amount <= 0) throw new IllegalArgumentException("Stock adjustment must be greater than zero.");
        Inventory inventory = lockInventory(productId);
        if (amount > inventory.getQuantity()) throw new InsufficientStockException("Only " + inventory.getQuantity() + " units are available.");
        inventory.setQuantity(inventory.getQuantity() - amount);
        return inventories.save(inventory);
    }

    @Transactional(readOnly = true)
    public List<Inventory> getAllInventory() { return inventories.findAll(); }

    @Transactional(readOnly = true)
    public List<Inventory> getLowStockProducts() { return inventories.findLowStockItems(); }

    private Inventory lockInventory(UUID productId) {
        return inventories.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new InventoryNotFoundException("Inventory not found for product " + productId));
    }
}
