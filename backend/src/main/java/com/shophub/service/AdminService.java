package com.shophub.service;

import com.shophub.config.ApiException;
import com.shophub.dto.Dto.*;
import com.shophub.model.OrderStatus;
import com.shophub.model.Product;
import com.shophub.model.User;
import com.shophub.repo.AuthTokenRepository;
import com.shophub.repo.OrderRepository;
import com.shophub.repo.ProductRepository;
import com.shophub.repo.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Business logic for the admin portal. The controller checks the ADMIN role before calling it. */
@Service
public class AdminService {
    private final UserRepository users;
    private final ProductRepository products;
    private final OrderRepository orders;
    private final AuthTokenRepository tokens;
    private final OrderService orderService;

    public AdminService(UserRepository users, ProductRepository products, OrderRepository orders,
                        AuthTokenRepository tokens, OrderService orderService) {
        this.users = users;
        this.products = products;
        this.orders = orders;
        this.tokens = tokens;
        this.orderService = orderService;
    }

    @Transactional(readOnly = true)
    public AdminStats stats() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) byStatus.put(s.name(), orders.countByStatus(s));
        List<AdminOrderDto> recent = orders.findTop5ByOrderByCreatedAtDesc().stream().map(Mappers::toAdminDto).toList();
        BigDecimal revenue = orders.sumTotalExcluding(OrderStatus.CANCELLED);
        return new AdminStats(users.count(), products.countByActiveTrue(), orders.count(),
                revenue == null ? BigDecimal.ZERO : revenue, byStatus, recent);
    }

    /** All orders, newest first. {@code status} is optional (PLACED, SHIPPED, ...). */
    @Transactional(readOnly = true)
    public List<AdminOrderDto> orders(String status) {
        var list = (status == null || status.isBlank())
                ? orders.findAllByOrderByCreatedAtDesc()
                : orders.findByStatusOrderByCreatedAtDesc(parseStatus(status));
        return list.stream().map(Mappers::toAdminDto).toList();
    }

    @Transactional
    public AdminOrderDto setOrderStatus(Long id, String status) {
        return Mappers.toAdminDto(orderService.adminSetStatus(id, parseStatus(status)));
    }

    /** Soft-deletes any listing (same as a seller removing it), so past orders stay intact. */
    @Transactional
    public void removeProduct(Long id) {
        Product p = products.findById(id).filter(Product::isActive)
                .orElseThrow(() -> ApiException.notFound("Product"));
        p.setActive(false);
    }

    @Transactional(readOnly = true)
    public List<AdminUserDto> users() {
        Map<Long, Long> orderCounts = orders.countPerUser().stream()
                .collect(Collectors.toMap(row -> (Long) row[0], row -> (Long) row[1]));
        return users.findAll(Sort.by("createdAt").descending()).stream()
                .map(u -> new AdminUserDto(u.getId(), u.getName(), u.getEmail(), u.getRole().name(),
                        u.isBlocked(), orderCounts.getOrDefault(u.getId(), 0L), u.getCreatedAt()))
                .toList();
    }

    /** Blocking also deletes the user's tokens, so they are signed out at once. */
    @Transactional
    public AdminUserDto setBlocked(User admin, Long userId, boolean blocked) {
        User target = users.findById(userId).orElseThrow(() -> ApiException.notFound("User"));
        if (target.getId().equals(admin.getId())) throw ApiException.badRequest("You can't block yourself");
        if (target.isAdmin()) throw ApiException.badRequest("Admin accounts can't be blocked");
        target.setBlocked(blocked);
        if (blocked) tokens.deleteByUser(target);
        long count = orders.countPerUser().stream()
                .filter(row -> target.getId().equals(row[0])).mapToLong(row -> (Long) row[1]).sum();
        return new AdminUserDto(target.getId(), target.getName(), target.getEmail(), target.getRole().name(),
                target.isBlocked(), count, target.getCreatedAt());
    }

    private static OrderStatus parseStatus(String s) {
        try {
            return OrderStatus.valueOf(s.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw ApiException.badRequest("Unknown order status: " + s);
        }
    }
}
