package com.example.order_inventory_system.inventory;

import com.example.order_inventory_system.product.Product;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "inventories")
public class Inventory {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @OneToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id", nullable = false, unique = true)
    private Product product;
    @Column(nullable = false)
    private int quantity;
    @Column(name = "reorder_level", nullable = false)
    private int reorderLevel;
    @Version
    private long version;
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected Inventory() {}
    public Inventory(Product product, int quantity, int reorderLevel) {
        if (quantity < 0 || reorderLevel < 0) throw new IllegalArgumentException("Stock values cannot be negative.");
        this.product = product; this.quantity = quantity; this.reorderLevel = reorderLevel;
    }
    @PreUpdate void touch() { updatedAt = Instant.now(); }
    public UUID getId() { return id; }
    public Product getProduct() { return product; }
    public int getQuantity() { return quantity; }
    public int getReorderLevel() { return reorderLevel; }
    public long getVersion() { return version; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setProduct(Product product) { this.product = product; }
    public void setQuantity(int quantity) {
        if (quantity < 0) throw new IllegalArgumentException("Quantity cannot be negative.");
        this.quantity = quantity;
    }
    public void setReorderLevel(int reorderLevel) {
        if (reorderLevel < 0) throw new IllegalArgumentException("Reorder level cannot be negative.");
        this.reorderLevel = reorderLevel;
    }
}
