package com.shophub.service;

import com.shophub.dto.Dto.*;
import com.shophub.model.*;
import java.math.BigDecimal;
import java.util.List;

/** Entity -> DTO conversion and the shared pricing rules. Call inside a transaction (lazy fields). */
public final class Mappers {
    private Mappers() {}

    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("50.00");
    public static final BigDecimal SHIPPING_FEE = new BigDecimal("4.99");

    /** Selling price after the listing's discount. */
    public static BigDecimal finalPrice(Product p) {
        return p.getSalePrice();
    }

    public static BigDecimal shippingFor(BigDecimal subtotal) {
        if (subtotal.signum() == 0 || subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0) {
            return BigDecimal.ZERO.setScale(2);
        }
        return SHIPPING_FEE;
    }

    public static UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getAddress(),
                u.getCity(), u.getState(), u.getZip(), u.getCreatedAt(), u.getRole().name());
    }

    public static AdminOrderDto toAdminDto(Order o) {
        User u = o.getUser();
        return new AdminOrderDto(toDto(o), u.getId(), u.getName(), u.getEmail());
    }

    public static ProductSummary toSummary(Product p) {
        return new ProductSummary(p.getId(), p.getName(), p.getCategory(), p.getBrand(), p.getPrice(),
                finalPrice(p), p.getDiscountPercentage(), round1(p.getRating()), p.getReviewCount(),
                p.getStock(), p.getThumbnail());
    }

    public static List<ProductSummary> toSummaries(List<Product> products) {
        return products.stream().map(Mappers::toSummary).toList();
    }

    public static ProductDetail toDetail(Product p) {
        User seller = p.getSeller();
        return new ProductDetail(p.getId(), p.getName(), p.getDescription(), p.getCategory(), p.getBrand(),
                p.getPrice(), finalPrice(p), p.getDiscountPercentage(), round1(p.getRating()), p.getReviewCount(),
                p.getStock(), p.getThumbnail(), List.copyOf(p.getImages()),
                seller == null ? null : seller.getId(), seller == null ? "ShopHub" : seller.getName(),
                p.getCreatedAt());
    }

    public static ReviewDto toDto(Review r) {
        return new ReviewDto(r.getId(), r.getReviewerName(), r.getRating(), r.getComment(), r.getCreatedAt());
    }

    public static OrderDto toDto(Order o) {
        List<OrderItemDto> items = o.getItems().stream()
                .map(i -> new OrderItemDto(i.getProductId(), i.getProductName(), i.getThumbnail(), i.getUnitPrice(),
                        i.getQuantity(), i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()))))
                .toList();
        int count = o.getItems().stream().mapToInt(OrderItem::getQuantity).sum();
        return new OrderDto(o.getId(), o.getStatus().name(), o.getCreatedAt(), items, count, o.getSubtotal(),
                o.getShippingFee(), o.getTotal(), o.getPaymentMethod(), o.getShipName(), o.getShipPhone(),
                o.getShipAddress(), o.getShipCity(), o.getShipState(), o.getShipZip());
    }

    private static double round1(double v) {
        return Math.round(v * 10) / 10.0;
    }
}
