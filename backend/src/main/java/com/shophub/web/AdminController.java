package com.shophub.web;

import com.shophub.config.ApiException;
import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.*;
import com.shophub.model.User;
import com.shophub.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * Admin portal API. Every method first calls requireAdmin(): the role is checked on the SERVER,
 * because anyone can call the API directly and skip the React pages.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService admin;

    public AdminController(AdminService admin) {
        this.admin = admin;
    }

    @GetMapping("/stats")
    public AdminStats stats(@CurrentUser User user) {
        requireAdmin(user);
        return admin.stats();
    }

    @GetMapping("/orders")
    public List<AdminOrderDto> orders(@CurrentUser User user, @RequestParam(required = false) String status) {
        requireAdmin(user);
        return admin.orders(status);
    }

    @PutMapping("/orders/{id}/status")
    public AdminOrderDto setStatus(@CurrentUser User user, @PathVariable Long id,
                                   @Valid @RequestBody OrderStatusRequest req) {
        requireAdmin(user);
        return admin.setOrderStatus(id, req.status());
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeProduct(@CurrentUser User user, @PathVariable Long id) {
        requireAdmin(user);
        admin.removeProduct(id);
    }

    @GetMapping("/users")
    public List<AdminUserDto> users(@CurrentUser User user) {
        requireAdmin(user);
        return admin.users();
    }

    @PutMapping("/users/{id}/blocked")
    public AdminUserDto setBlocked(@CurrentUser User user, @PathVariable Long id, @Valid @RequestBody BlockRequest req) {
        requireAdmin(user);
        return admin.setBlocked(user, id, req.blocked());
    }

    /** 401 if not signed in (done by @CurrentUser), 403 if signed in but not an admin. */
    private static void requireAdmin(User user) {
        if (!user.isAdmin()) throw ApiException.forbidden("Admins only");
    }
}
