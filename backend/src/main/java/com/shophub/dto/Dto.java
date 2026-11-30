package com.shophub.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/** Request and response shapes for the REST API. Entities are never serialized directly. */
public final class Dto {
    private Dto() {}

    // ---------- Auth & account ----------

    public record SignupRequest(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100, message = "must be at least 6 characters") String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record AuthResponse(String token, UserDto user) {}

    public record UserDto(Long id, String name, String email, String phone, String address,
                          String city, String state, String zip, Instant createdAt, String role) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 80) String name,
            @Size(max = 20) String phone,
            @Size(max = 200) String address,
            @Size(max = 80) String city,
            @Size(max = 80) String state,
            @Size(max = 12) String zip) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 6, max = 100, message = "must be at least 6 characters") String newPassword) {}

    // ---------- Products ----------

    public record ProductSummary(Long id, String name, String category, String brand,
                                 BigDecimal price, BigDecimal finalPrice, double discountPercentage,
                                 double rating, int reviewCount, int stock, String thumbnail) {}

    public record ProductDetail(Long id, String name, String description, String category, String brand,
                                BigDecimal price, BigDecimal finalPrice, double discountPercentage,
                                double rating, int reviewCount, int stock, String thumbnail,
                                List<String> images, Long sellerId, String sellerName, Instant createdAt) {}

    public record ProductRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 2000) String description,
            @NotBlank @Size(max = 60) String category,
            @Size(max = 60) String brand,
            @NotNull @DecimalMin(value = "0.01") @Digits(integer = 9, fraction = 2) BigDecimal price,
            @DecimalMin("0") @DecimalMax("90") Double discountPercentage,
            @NotNull @Min(0) @Max(100000) Integer stock,
            @NotEmpty(message = "must include at least one image URL") @Size(max = 8)
            List<@NotBlank @Size(max = 1000) String> images) {}

    public record CategoryDto(String name, long count, String image) {}

    public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {}

    public record HomeResponse(List<CategoryDto> categories, List<ProductSummary> topRated,
                               List<ProductSummary> deals) {}

    // ---------- Reviews ----------

    public record ReviewDto(Long id, String userName, int rating, String comment, Instant createdAt) {}

    public record ReviewRequest(@NotNull @Min(1) @Max(5) Integer rating, @Size(max = 1000) String comment) {}

    // ---------- Cart ----------

    public record CartItemDto(Long productId, String name, String thumbnail, BigDecimal unitPrice,
                              int quantity, int stock, BigDecimal lineTotal) {}

    public record CartDto(List<CartItemDto> items, int itemCount, BigDecimal subtotal,
                          BigDecimal shippingFee, BigDecimal total) {}

    public record CartAddRequest(@NotNull Long productId, @Min(1) @Max(100) Integer quantity) {}

    public record CartUpdateRequest(@NotNull @Min(1) @Max(100) Integer quantity) {}

    // ---------- Orders ----------

    public record CheckoutRequest(
            @NotBlank @Size(max = 80) String shipName,
            @NotBlank @Size(max = 20) String shipPhone,
            @NotBlank @Size(max = 200) String shipAddress,
            @NotBlank @Size(max = 80) String shipCity,
            @NotBlank @Size(max = 80) String shipState,
            @NotBlank @Size(max = 12) String shipZip,
            @NotBlank @Pattern(regexp = "CARD|UPI|COD", message = "must be CARD, UPI or COD") String paymentMethod) {}

    public record OrderItemDto(Long productId, String productName, String thumbnail,
                               BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {}

    public record OrderDto(Long id, String status, Instant createdAt, List<OrderItemDto> items, int itemCount,
                           BigDecimal subtotal, BigDecimal shippingFee, BigDecimal total, String paymentMethod,
                           String shipName, String shipPhone, String shipAddress, String shipCity,
                           String shipState, String shipZip) {}

    // ---------- Admin ----------

    public record AdminOrderDto(OrderDto order, Long customerId, String customerName, String customerEmail) {}

    public record AdminUserDto(Long id, String name, String email, String role, boolean blocked,
                               long orderCount, Instant createdAt) {}

    public record AdminStats(long users, long products, long orders, BigDecimal revenue,
                             Map<String, Long> ordersByStatus, List<AdminOrderDto> recentOrders) {}

    public record OrderStatusRequest(
            @NotBlank @Pattern(regexp = "SHIPPED|DELIVERED|CANCELLED", message = "must be SHIPPED, DELIVERED or CANCELLED")
            String status) {}

    public record BlockRequest(@NotNull Boolean blocked) {}

    // ---------- Errors ----------

    public record ErrorResponse(String message) {}
}
