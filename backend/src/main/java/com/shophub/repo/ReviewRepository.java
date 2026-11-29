package com.shophub.repo;

import com.shophub.model.Product;
import com.shophub.model.Review;
import com.shophub.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductOrderByCreatedAtDesc(Product product);
    boolean existsByProductAndUser(Product product, User user);
}
