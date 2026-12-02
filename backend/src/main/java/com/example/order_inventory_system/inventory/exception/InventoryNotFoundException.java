package com.example.order_inventory_system.inventory.exception;
import com.example.order_inventory_system.common.NotFoundException;
public class InventoryNotFoundException extends NotFoundException {
    public InventoryNotFoundException(String message) { super(message); }
}
