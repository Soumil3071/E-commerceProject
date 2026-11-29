package com.shophub.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

/** A line on an order. Name, image and price are snapshotted at purchase time. */
@Entity
@Table(name = "order_items")
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Order order;

    private Long productId;
    private String productName;

    @Column(length = 1000)
    private String thumbnail;

    @Column(precision = 12, scale = 2)
    private BigDecimal unitPrice;

    private int quantity;

    public OrderItem() {}

    public OrderItem(Product product, BigDecimal unitPrice, int quantity) {
        this.productId = product.getId();
        this.productName = product.getName();
        this.thumbnail = product.getThumbnail();
        this.unitPrice = unitPrice;
        this.quantity = quantity;
    }

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    void setOrder(Order order) { this.order = order; }
    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public String getThumbnail() { return thumbnail; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public int getQuantity() { return quantity; }
}
