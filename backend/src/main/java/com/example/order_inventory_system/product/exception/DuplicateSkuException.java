package com.example.order_inventory_system.product.exception;

import com.example.order_inventory_system.common.ConflictException;

public class DuplicateSkuException extends ConflictException {
    public DuplicateSkuException(String message) { super(message); }
}
