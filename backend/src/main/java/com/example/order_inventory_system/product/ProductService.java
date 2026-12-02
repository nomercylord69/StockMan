package com.example.order_inventory_system.product;

import com.example.order_inventory_system.common.NotFoundException;
import com.example.order_inventory_system.product.dto.ProductRequest;
import com.example.order_inventory_system.product.dto.ProductResponse;
import com.example.order_inventory_system.product.exception.DuplicateSkuException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProductService {
    private final ProductRepository products;
    public ProductService(ProductRepository products) { this.products = products; }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll(String search) {
        List<Product> result = search == null || search.isBlank()
                ? products.findAll() : products.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(search, search);
        return result.stream().map(this::map).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(UUID id) { return map(get(id)); }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (products.existsBySkuIgnoreCase(request.sku())) throw new DuplicateSkuException("A product with this SKU already exists.");
        return map(products.save(new Product(request.name().trim(), request.description(), request.sku().trim(), request.price())));
    }

    @Transactional
    public ProductResponse update(UUID id, ProductRequest request) {
        Product product = get(id);
        if (!product.getSku().equalsIgnoreCase(request.sku()) && products.existsBySkuIgnoreCase(request.sku()))
            throw new DuplicateSkuException("A product with this SKU already exists.");
        product.setName(request.name().trim()); product.setDescription(request.description());
        product.setSku(request.sku().trim()); product.setPrice(request.price());
        return map(products.save(product));
    }

    @Transactional
    public void archive(UUID id) { get(id).setActive(false); }

    private Product get(UUID id) { return products.findById(id).orElseThrow(() -> new NotFoundException("Product not found: " + id)); }
    private ProductResponse map(Product p) { return new ProductResponse(p.getId(), p.getName(), p.getDescription(), p.getSku(), p.getPrice(), p.isActive(), p.getCreatedAt()); }
}
