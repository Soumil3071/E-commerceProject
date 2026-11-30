package com.shophub.service;

import com.shophub.config.ApiException;
import com.shophub.dto.Dto.CheckoutRequest;
import com.shophub.dto.Dto.OrderDto;
import com.shophub.model.*;
import com.shophub.repo.CartItemRepository;
import com.shophub.repo.OrderRepository;
import com.shophub.repo.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {
    private final OrderRepository orders;
    private final CartItemRepository cart;
    private final ProductRepository products;

    public OrderService(OrderRepository orders, CartItemRepository cart, ProductRepository products) {
        this.orders = orders;
        this.cart = cart;
        this.products = products;
    }

    /** Turns the user's cart into an order, reserving stock, then empties the cart. */
    @Transactional
    public OrderDto checkout(User user, CheckoutRequest req) {
        List<CartItem> items = cart.findByUserOrderByIdAsc(user);
        if (items.isEmpty()) throw ApiException.badRequest("Your cart is empty");

        Order order = new Order();
        order.setUser(user);
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem ci : items) {
            Product p = ci.getProduct();
            if (!p.isActive()) throw ApiException.badRequest(p.getName() + " is no longer available");
            if (ci.getQuantity() > p.getStock()) {
                throw ApiException.badRequest("Only " + p.getStock() + " of " + p.getName() + " left in stock");
            }
            p.setStock(p.getStock() - ci.getQuantity());
            BigDecimal unit = Mappers.finalPrice(p);
            order.addItem(new OrderItem(p, unit, ci.getQuantity()));
            subtotal = subtotal.add(unit.multiply(BigDecimal.valueOf(ci.getQuantity())));
        }
        BigDecimal shipping = Mappers.shippingFor(subtotal);
        order.setSubtotal(subtotal);
        order.setShippingFee(shipping);
        order.setTotal(subtotal.add(shipping));
        order.setPaymentMethod(req.paymentMethod());
        order.setShipName(req.shipName().trim());
        order.setShipPhone(req.shipPhone().trim());
        order.setShipAddress(req.shipAddress().trim());
        order.setShipCity(req.shipCity().trim());
        order.setShipState(req.shipState().trim());
        order.setShipZip(req.shipZip().trim());
        orders.save(order);
        cart.deleteByUser(user);
        return Mappers.toDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> list(User user) {
        return orders.findByUserOrderByCreatedAtDesc(user).stream().map(Mappers::toDto).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto get(User user, Long id) {
        return Mappers.toDto(find(user, id));
    }

    /** Cancelling is allowed until the order ships; the reserved stock goes back on sale. */
    @Transactional
    public OrderDto cancel(User user, Long id) {
        Order order = find(user, id);
        if (order.getStatus() != OrderStatus.PLACED) {
            throw ApiException.badRequest("Only orders that haven't shipped yet can be cancelled");
        }
        order.setStatus(OrderStatus.CANCELLED);
        restock(order);
        return Mappers.toDto(order);
    }

    /**
     * Admin status change for any order. Only forward steps are allowed:
     * PLACED -> SHIPPED, SHIPPED -> DELIVERED, and PLACED -> CANCELLED (stock goes back).
     */
    @Transactional
    public Order adminSetStatus(Long id, OrderStatus to) {
        Order order = orders.findById(id).orElseThrow(() -> ApiException.notFound("Order"));
        OrderStatus from = order.getStatus();
        boolean allowed = switch (to) {
            case SHIPPED, CANCELLED -> from == OrderStatus.PLACED;
            case DELIVERED -> from == OrderStatus.SHIPPED;
            case PLACED -> false;
        };
        if (!allowed) {
            throw ApiException.badRequest("Can't change an order from " + from + " to " + to);
        }
        order.setStatus(to);
        if (to == OrderStatus.CANCELLED) restock(order);
        return order;
    }

    private void restock(Order order) {
        for (OrderItem item : order.getItems()) {
            products.findById(item.getProductId()).ifPresent(p -> p.setStock(p.getStock() + item.getQuantity()));
        }
    }

    private Order find(User user, Long id) {
        return orders.findByIdAndUser(id, user).orElseThrow(() -> ApiException.notFound("Order"));
    }
}
