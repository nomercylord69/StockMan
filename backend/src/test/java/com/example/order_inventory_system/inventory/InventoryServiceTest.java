package com.example.order_inventory_system.inventory;

import com.example.order_inventory_system.auth.AppUser;
import com.example.order_inventory_system.product.Product;
import com.example.order_inventory_system.product.ProductRepository;
import com.example.order_inventory_system.common.NotFoundException;
import com.example.order_inventory_system.inventory.exception.InventoryAlreadyExistsException;
import com.example.order_inventory_system.inventory.exception.InsufficientStockException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {
    @Mock InventoryRepository inventories;
    @Mock ProductRepository products;
    @InjectMocks InventoryService service;

    private Product product(UUID id) {
        Product p = new Product("Wireless Mouse", "Ergonomic", "MOUSE-101", new BigDecimal("799.00"));
        ReflectionTestUtils.setField(p, "id", id);
        return p;
    }

    @Test void createsInventoryWhenProductExistsAndHasNoStockRecord() {
        UUID id = UUID.randomUUID(); Product product = product(id);
        when(products.findById(id)).thenReturn(Optional.of(product));
        when(inventories.findByProduct_Id(id)).thenReturn(Optional.empty());
        when(inventories.save(any(Inventory.class))).thenAnswer(call -> call.getArgument(0));
        Inventory result = service.createInventory(id, 30, 5);
        assertEquals(30, result.getQuantity()); assertEquals(5, result.getReorderLevel());
        assertEquals(product, result.getProduct()); verify(inventories).save(any(Inventory.class));
    }

    @Test void rejectsDuplicateInventory() {
        UUID id = UUID.randomUUID(); Product product = product(id);
        when(products.findById(id)).thenReturn(Optional.of(product));
        when(inventories.findByProduct_Id(id)).thenReturn(Optional.of(new Inventory(product, 4, 2)));
        assertThrows(InventoryAlreadyExistsException.class, () -> service.createInventory(id, 10, 2));
        verify(inventories, never()).save(any());
    }

    @Test void rejectsMissingProduct() {
        UUID id = UUID.randomUUID(); when(products.findById(id)).thenReturn(Optional.empty());
        assertThrows(NotFoundException.class, () -> service.createInventory(id, 10, 2));
        verifyNoInteractions(inventories);
    }

    @Test void rejectsNegativeOpeningQuantityBeforeDatabaseAccess() {
        assertThrows(IllegalArgumentException.class, () -> service.createInventory(UUID.randomUUID(), -1, 0));
        verifyNoInteractions(products, inventories);
    }

    @Test void addsAndReducesStock() {
        UUID id = UUID.randomUUID(); Inventory inventory = new Inventory(product(id), 20, 5);
        when(inventories.findByProductIdForUpdate(id)).thenReturn(Optional.of(inventory));
        when(inventories.save(any(Inventory.class))).thenAnswer(call -> call.getArgument(0));
        assertEquals(35, service.addStock(id, 15).getQuantity());
        assertEquals(30, service.reduceStock(id, 5).getQuantity());
    }

    @Test void preventsStockGoingBelowZero() {
        UUID id = UUID.randomUUID(); Inventory inventory = new Inventory(product(id), 3, 1);
        when(inventories.findByProductIdForUpdate(id)).thenReturn(Optional.of(inventory));
        assertThrows(InsufficientStockException.class, () -> service.reduceStock(id, 4));
        verify(inventories, never()).save(any());
    }

    @Test void returnsLowStockRecordsFromRepository() {
        Inventory low = new Inventory(product(UUID.randomUUID()), 2, 5);
        when(inventories.findLowStockItems()).thenReturn(List.of(low));
        assertEquals(1, service.getLowStockProducts().size());
    }
}
