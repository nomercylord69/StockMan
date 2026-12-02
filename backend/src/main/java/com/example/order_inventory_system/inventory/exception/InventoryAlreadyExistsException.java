package com.example.order_inventory_system.inventory.exception;
import com.example.order_inventory_system.common.ConflictException;
public class InventoryAlreadyExistsException extends ConflictException {
    public InventoryAlreadyExistsException(String message) { super(message); }
}
