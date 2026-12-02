package com.example.order_inventory_system.product;

import com.example.order_inventory_system.common.ConflictException;
import com.example.order_inventory_system.product.dto.ProductRequest;
import com.example.order_inventory_system.product.dto.ProductResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {
    @Mock ProductRepository products;
    @InjectMocks ProductService service;

    @Test void createsProductAndMapsResponse() {
        UUID id = UUID.randomUUID();
        when(products.existsBySkuIgnoreCase("MOUSE-1")).thenReturn(false);
        when(products.save(any(Product.class))).thenAnswer(call -> {
            Product p = call.getArgument(0); ReflectionTestUtils.setField(p, "id", id); return p;
        });
        ProductResponse result = service.create(new ProductRequest("Mouse", "Wireless", "MOUSE-1", new BigDecimal("499.00")));
        assertEquals(id, result.id()); assertEquals("MOUSE-1", result.sku());
        assertEquals(new BigDecimal("499.00"), result.price());
    }

    @Test void rejectsDuplicateSku() {
        when(products.existsBySkuIgnoreCase("MOUSE-1")).thenReturn(true);
        assertThrows(ConflictException.class, () -> service.create(
                new ProductRequest("Mouse", null, "MOUSE-1", new BigDecimal("499.00"))));
        verify(products, never()).save(any());
    }

    @Test void searchesByNameOrSku() {
        when(products.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase("mouse", "mouse"))
                .thenReturn(List.of(new Product("Wireless Mouse", "Wireless", "MOUSE-1", new BigDecimal("499.00"))));
        assertEquals(1, service.findAll("mouse").size());
    }
}
