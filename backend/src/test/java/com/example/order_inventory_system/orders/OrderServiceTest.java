package com.example.order_inventory_system.orders;

import com.example.order_inventory_system.auth.AppUser;
import com.example.order_inventory_system.auth.Role;
import com.example.order_inventory_system.auth.UserRepository;
import com.example.order_inventory_system.common.NotFoundException;
import com.example.order_inventory_system.inventory.Inventory;
import com.example.order_inventory_system.inventory.InventoryRepository;
import com.example.order_inventory_system.inventory.exception.InsufficientStockException;
import com.example.order_inventory_system.orders.dto.CreateOrderRequest;
import com.example.order_inventory_system.orders.dto.OrderLineRequest;
import com.example.order_inventory_system.product.Product;
import com.example.order_inventory_system.product.ProductRepository;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock OrderRepository orders;
    @Mock ProductRepository products;
    @Mock InventoryRepository inventories;
    @Mock UserRepository users;
    @InjectMocks OrderService service;

    @Test void placesOrderAndReservesStockInTheSameServiceTransaction() {
        UUID productId = UUID.randomUUID();
        Product product = new Product("Keyboard", "Mechanical keyboard", "KEY-001", new BigDecimal("1500.00"));
        ReflectionTestUtils.setField(product, "id", productId);
        Inventory inventory = new Inventory(product, 12, 3);
        AppUser user = new AppUser("Test Customer", "customer@example.com", "hash", Role.CUSTOMER);
        when(users.findByEmailIgnoreCase("customer@example.com")).thenReturn(Optional.of(user));
        when(products.findById(productId)).thenReturn(Optional.of(product));
        when(inventories.findByProductIdForUpdate(productId)).thenReturn(Optional.of(inventory));
        when(orders.save(any(OrderEntity.class))).thenAnswer(call -> call.getArgument(0));

        var response = service.place("customer@example.com",
                new CreateOrderRequest(List.of(new OrderLineRequest(productId, 2))));

        assertEquals(new BigDecimal("3000.00"), response.totalAmount());
        assertEquals(OrderStatus.PLACED, response.status());
        assertEquals(10, inventory.getQuantity());
        assertEquals(1, response.items().size());
        verify(orders).save(any(OrderEntity.class));
    }

    @Test void rejectsOrderWhenStockIsInsufficient() {
        UUID productId = UUID.randomUUID();
        Product product = new Product("Keyboard", "Mechanical keyboard", "KEY-001", new BigDecimal("1500.00"));
        ReflectionTestUtils.setField(product, "id", productId);
        Inventory inventory = new Inventory(product, 1, 1);
        AppUser user = new AppUser("Test Customer", "customer@example.com", "hash", Role.CUSTOMER);
        when(users.findByEmailIgnoreCase("customer@example.com")).thenReturn(Optional.of(user));
        when(products.findById(productId)).thenReturn(Optional.of(product));
        when(inventories.findByProductIdForUpdate(productId)).thenReturn(Optional.of(inventory));

        assertThrows(InsufficientStockException.class, () -> service.place("customer@example.com",
                new CreateOrderRequest(List.of(new OrderLineRequest(productId, 2)))));
        assertEquals(1, inventory.getQuantity());
        verify(orders, never()).save(any());
    }
}
