package com.example.order_inventory_system.inventory;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InventoryRepository extends JpaRepository<Inventory, UUID> {
    Optional<Inventory> findByProduct_Id(UUID productId);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Inventory i where i.product.id = :productId")
    Optional<Inventory> findByProductIdForUpdate(@Param("productId") UUID productId);
    @Query("select i from Inventory i join fetch i.product where i.quantity <= i.reorderLevel order by i.quantity asc")
    List<Inventory> findLowStockItems();
    long countByQuantityLessThanEqual(int quantity);
    @Query("select coalesce(sum(i.quantity), 0) from Inventory i")
    long totalUnitsInStock();
}
