package com.example.order_inventory_system.inventory.exception;
import com.example.order_inventory_system.common.ConflictException;
public class InsufficientStockException extends ConflictException {
    public InsufficientStockException(String message) { super(message); }
}
