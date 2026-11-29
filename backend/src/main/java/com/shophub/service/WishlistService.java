package com.shophub.service;

import com.shophub.config.ApiException;
import com.shophub.dto.Dto.ProductSummary;
import com.shophub.model.Product;
import com.shophub.model.User;
import com.shophub.model.WishlistItem;
import com.shophub.repo.ProductRepository;
import com.shophub.repo.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class WishlistService {
    private final WishlistItemRepository wishlist;
    private final ProductRepository products;

    public WishlistService(WishlistItemRepository wishlist, ProductRepository products) {
        this.wishlist = wishlist;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<ProductSummary> list(User user) {
        return wishlist.findByUserOrderByIdDesc(user).stream()
                .map(WishlistItem::getProduct)
                .filter(Product::isActive)
                .map(Mappers::toSummary)
                .toList();
    }

    @Transactional
    public List<ProductSummary> add(User user, Long productId) {
        Product p = products.findById(productId).filter(Product::isActive)
                .orElseThrow(() -> ApiException.notFound("Product"));
        if (wishlist.findByUserAndProduct(user, p).isEmpty()) {
            wishlist.save(new WishlistItem(user, p));
        }
        return list(user);
    }

    @Transactional
    public List<ProductSummary> remove(User user, Long productId) {
        products.findById(productId)
                .flatMap(p -> wishlist.findByUserAndProduct(user, p))
                .ifPresent(wishlist::delete);
        return list(user);
    }
}
