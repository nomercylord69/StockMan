package com.example.order_inventory_system.orders;

import com.example.order_inventory_system.auth.AppUser;
import com.example.order_inventory_system.auth.UserRepository;
import com.example.order_inventory_system.common.NotFoundException;
import com.example.order_inventory_system.inventory.Inventory;
import com.example.order_inventory_system.inventory.InventoryRepository;
import com.example.order_inventory_system.inventory.exception.InsufficientStockException;
import com.example.order_inventory_system.orders.dto.CreateOrderRequest;
import com.example.order_inventory_system.orders.dto.OrderLineRequest;
import com.example.order_inventory_system.orders.dto.OrderItemResponse;
import com.example.order_inventory_system.orders.dto.OrderResponse;
import com.example.order_inventory_system.product.Product;
import com.example.order_inventory_system.product.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class OrderService {
    private final OrderRepository orders;
    private final ProductRepository products;
    private final InventoryRepository inventories;
    private final UserRepository users;

    public OrderService(OrderRepository orders, ProductRepository products,
                        InventoryRepository inventories, UserRepository users) {
        this.orders = orders; this.products = products; this.inventories = inventories; this.users = users;
    }

    @Transactional
    public OrderResponse place(String email, CreateOrderRequest request) {
        AppUser user = users.findByEmailIgnoreCase(email).orElseThrow(() -> new NotFoundException("Account not found."));
        Map<UUID, Integer> quantities = new LinkedHashMap<>();
        for (OrderLineRequest line : request.items()) {
            try { quantities.merge(line.productId(), line.quantity(), Math::addExact); }
            catch (ArithmeticException ex) { throw new IllegalArgumentException("Combined item quantity is too large."); }
        }

        OrderEntity order = new OrderEntity(user);
        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<UUID, Integer> entry : quantities.entrySet().stream()
                .sorted(Map.Entry.comparingByKey()).toList()) {
            Product product = products.findById(entry.getKey()).filter(Product::isActive)
                    .orElseThrow(() -> new NotFoundException("Active product not found: " + entry.getKey()));
            Inventory inventory = inventories.findByProductIdForUpdate(product.getId())
                    .orElseThrow(() -> new NotFoundException("Inventory is not configured for " + product.getName()));
            int requested = entry.getValue();
            if (requested > inventory.getQuantity())
                throw new InsufficientStockException(product.getName() + ": only " + inventory.getQuantity() + " units are available.");
            inventory.setQuantity(inventory.getQuantity() - requested);
            OrderItem item = new OrderItem(product, requested);
            order.addItem(item);
            total = total.add(item.getLineTotal());
        }
        order.setTotalAmount(total);
        return map(orders.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> all() { return orders.findAllByOrderByCreatedAtDesc().stream().map(this::map).toList(); }

    @Transactional(readOnly = true)
    public List<OrderResponse> mine(String email) {
        return orders.findAllByUser_EmailOrderByCreatedAtDesc(email).stream().map(this::map).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getMine(UUID id, String email) {
        return map(orders.findByIdAndUser_Email(id, email)
                .orElseThrow(() -> new NotFoundException("Order not found.")));
    }

    @Transactional
    public OrderResponse fulfill(UUID id) {
        OrderEntity order = orders.findByIdForUpdate(id).orElseThrow(() -> new NotFoundException("Order not found."));
        if (order.getStatus() != OrderStatus.PLACED) throw new IllegalArgumentException("Only placed orders can be fulfilled.");
        order.setStatus(OrderStatus.FULFILLED);
        return map(order);
    }

    @Transactional
    public OrderResponse cancel(UUID id, String email) {
        OrderEntity order = orders.findByIdAndUserEmailForUpdate(id, email)
                .orElseThrow(() -> new NotFoundException("Order not found."));
        if (order.getStatus() != OrderStatus.PLACED) throw new IllegalArgumentException("Only placed orders can be cancelled.");
        for (OrderItem item : order.getItems().stream()
                .sorted(java.util.Comparator.comparing(i -> i.getProduct().getId())).toList()) {
            Inventory inventory = inventories.findByProductIdForUpdate(item.getProduct().getId())
                    .orElseThrow(() -> new NotFoundException("Inventory is missing for " + item.getSku()));
            inventory.setQuantity(Math.addExact(inventory.getQuantity(), item.getQuantity()));
        }
        order.setStatus(OrderStatus.CANCELLED);
        return map(order);
    }

    private OrderResponse map(OrderEntity order) {
        List<OrderItemResponse> items = order.getItems().stream().map(i -> new OrderItemResponse(
                i.getProduct().getId(), i.getProductName(), i.getSku(), i.getQuantity(), i.getUnitPrice(), i.getLineTotal())).toList();
        return new OrderResponse(order.getId(), order.getUser().getEmail(), order.getStatus(), order.getTotalAmount(), order.getCreatedAt(), items);
    }
}
