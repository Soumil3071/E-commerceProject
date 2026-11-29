package com.shophub.web;

import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.*;
import com.shophub.model.User;
import com.shophub.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orders;

    public OrderController(OrderService orders) {
        this.orders = orders;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDto checkout(@CurrentUser User user, @Valid @RequestBody CheckoutRequest req) {
        return orders.checkout(user, req);
    }

    @GetMapping
    public List<OrderDto> list(@CurrentUser User user) {
        return orders.list(user);
    }

    @GetMapping("/{id}")
    public OrderDto get(@CurrentUser User user, @PathVariable Long id) {
        return orders.get(user, id);
    }

    @PostMapping("/{id}/cancel")
    public OrderDto cancel(@CurrentUser User user, @PathVariable Long id) {
        return orders.cancel(user, id);
    }
}
