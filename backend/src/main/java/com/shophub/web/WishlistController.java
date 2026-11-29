package com.shophub.web;

import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.ProductSummary;
import com.shophub.model.User;
import com.shophub.service.WishlistService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistService wishlist;

    public WishlistController(WishlistService wishlist) {
        this.wishlist = wishlist;
    }

    @GetMapping
    public List<ProductSummary> list(@CurrentUser User user) {
        return wishlist.list(user);
    }

    @PostMapping("/{productId}")
    public List<ProductSummary> add(@CurrentUser User user, @PathVariable Long productId) {
        return wishlist.add(user, productId);
    }

    @DeleteMapping("/{productId}")
    public List<ProductSummary> remove(@CurrentUser User user, @PathVariable Long productId) {
        return wishlist.remove(user, productId);
    }
}
