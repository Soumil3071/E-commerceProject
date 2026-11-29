package com.shophub.repo;

import com.shophub.model.Product;
import com.shophub.model.User;
import com.shophub.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findByUserOrderByIdDesc(User user);
    Optional<WishlistItem> findByUserAndProduct(User user, Product product);
}
