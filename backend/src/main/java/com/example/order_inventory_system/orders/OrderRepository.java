package com.example.order_inventory_system.orders;

import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<OrderEntity, UUID> {
    List<OrderEntity> findAllByUser_EmailOrderByCreatedAtDesc(String email);
    List<OrderEntity> findAllByOrderByCreatedAtDesc();
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from OrderEntity o where o.id = :id")
    Optional<OrderEntity> findByIdForUpdate(@Param("id") UUID id);
    Optional<OrderEntity> findByIdAndUser_Email(UUID id, String email);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from OrderEntity o where o.id = :id and o.user.email = :email")
    Optional<OrderEntity> findByIdAndUserEmailForUpdate(@Param("id") UUID id, @Param("email") String email);
    long countByStatus(OrderStatus status);
    long count();
}
