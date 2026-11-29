package com.shophub.service;

import com.shophub.config.ApiException;
import com.shophub.dto.Dto.CartDto;
import com.shophub.dto.Dto.CartItemDto;
import com.shophub.model.CartItem;
import com.shophub.model.Product;
import com.shophub.model.User;
import com.shophub.repo.CartItemRepository;
import com.shophub.repo.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {
    private final CartItemRepository cart;
    private final ProductRepository products;

    public CartService(CartItemRepository cart, ProductRepository products) {
        this.cart = cart;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public CartDto get(User user) {
        List<CartItemDto> items = cart.findByUserOrderByIdAsc(user).stream()
                .filter(ci -> ci.getProduct().isActive())
                .map(ci -> {
                    Product p = ci.getProduct();
                    BigDecimal unit = Mappers.finalPrice(p);
                    return new CartItemDto(p.getId(), p.getName(), p.getThumbnail(), unit, ci.getQuantity(),
                            p.getStock(), unit.multiply(BigDecimal.valueOf(ci.getQuantity())));
                })
                .toList();
        BigDecimal subtotal = items.stream().map(CartItemDto::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal shipping = Mappers.shippingFor(subtotal);
        int count = items.stream().mapToInt(CartItemDto::quantity).sum();
        return new CartDto(items, count, subtotal, shipping, subtotal.add(shipping));
    }

    @Transactional
    public CartDto add(User user, Long productId, int quantity) {
        Product p = products.findById(productId).filter(Product::isActive)
                .orElseThrow(() -> ApiException.notFound("Product"));
        if (p.getSeller() != null && p.getSeller().getId().equals(user.getId())) {
            throw ApiException.badRequest("You can't buy your own listing");
        }
        CartItem item = cart.findByUserAndProduct(user, p).orElseGet(() -> new CartItem(user, p, 0));
        int newQty = item.getQuantity() + quantity;
        checkStock(p, newQty);
        item.setQuantity(newQty);
        cart.save(item);
        return get(user);
    }

    @Transactional
    public CartDto update(User user, Long productId, int quantity) {
        CartItem item = findItem(user, productId);
        checkStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        return get(user);
    }

    @Transactional
    public CartDto remove(User user, Long productId) {
        cart.delete(findItem(user, productId));
        return get(user);
    }

    private CartItem findItem(User user, Long productId) {
        Product p = products.findById(productId).orElseThrow(() -> ApiException.notFound("Product"));
        return cart.findByUserAndProduct(user, p).orElseThrow(() -> ApiException.notFound("Cart item"));
    }

    private static void checkStock(Product p, int qty) {
        if (p.getStock() <= 0) throw ApiException.badRequest(p.getName() + " is out of stock");
        if (qty > p.getStock()) throw ApiException.badRequest("Only " + p.getStock() + " of " + p.getName() + " left in stock");
    }
}
