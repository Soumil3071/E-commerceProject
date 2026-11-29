package com.shophub.web;

import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.*;
import com.shophub.model.User;
import com.shophub.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {
    private final CartService cart;

    public CartController(CartService cart) {
        this.cart = cart;
    }

    @GetMapping
    public CartDto get(@CurrentUser User user) {
        return cart.get(user);
    }

    @PostMapping
    public CartDto add(@CurrentUser User user, @Valid @RequestBody CartAddRequest req) {
        return cart.add(user, req.productId(), req.quantity() == null ? 1 : req.quantity());
    }

    @PutMapping("/{productId}")
    public CartDto update(@CurrentUser User user, @PathVariable Long productId, @Valid @RequestBody CartUpdateRequest req) {
        return cart.update(user, productId, req.quantity());
    }

    @DeleteMapping("/{productId}")
    public CartDto remove(@CurrentUser User user, @PathVariable Long productId) {
        return cart.remove(user, productId);
    }
}
