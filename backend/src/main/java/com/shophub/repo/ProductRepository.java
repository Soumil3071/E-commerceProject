package com.shophub.repo;

import com.shophub.model.Product;
import com.shophub.model.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    /** Rows of [category, product count, a representative thumbnail]. */
    @Query("select p.category, count(p), min(p.thumbnail) from Product p where p.active = true group by p.category order by p.category")
    List<Object[]> countByCategory();

    List<Product> findBySellerAndActiveTrueOrderByCreatedAtDesc(User seller);

    List<Product> findByCategoryAndActiveTrueAndIdNot(String category, Long id, Pageable pageable);

    List<Product> findByActiveTrueOrderByRatingDesc(Pageable pageable);

    List<Product> findByActiveTrueOrderByDiscountPercentageDesc(Pageable pageable);

    long countByActiveTrue();
}
