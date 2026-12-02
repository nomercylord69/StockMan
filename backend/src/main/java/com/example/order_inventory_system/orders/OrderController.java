package com.example.order_inventory_system.orders;

import com.example.order_inventory_system.orders.dto.CreateOrderRequest;
import com.example.order_inventory_system.orders.dto.OrderResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;
    public OrderController(OrderService service) { this.service = service; }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse place(@Valid @RequestBody CreateOrderRequest request, Authentication authentication) {
        return service.place(authentication.getName(), request);
    }
    @GetMapping("/mine")
    public List<OrderResponse> mine(Authentication authentication) { return service.mine(authentication.getName()); }
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public List<OrderResponse> all() { return service.all(); }
    @GetMapping("/{id}")
    public OrderResponse get(@PathVariable UUID id, Authentication authentication) { return service.getMine(id, authentication.getName()); }
    @PatchMapping("/{id}/cancel")
    public OrderResponse cancel(@PathVariable UUID id, Authentication authentication) { return service.cancel(id, authentication.getName()); }
    @PatchMapping("/{id}/fulfill")
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    public OrderResponse fulfill(@PathVariable UUID id) { return service.fulfill(id); }
}
