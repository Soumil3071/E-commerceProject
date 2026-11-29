package com.shophub.service;

import com.shophub.config.ApiException;
import com.shophub.dto.Dto.*;
import com.shophub.model.Product;
import com.shophub.model.Review;
import com.shophub.model.User;
import com.shophub.repo.ProductRepository;
import com.shophub.repo.ReviewRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
public class ProductService {
    private final ProductRepository products;
    private final ReviewRepository reviews;

    public ProductService(ProductRepository products, ReviewRepository reviews) {
        this.products = products;
        this.reviews = reviews;
    }

    /**
     * Full-text-ish search: every word of {@code q} must appear in the name, brand, category or description.
     */
    @Transactional(readOnly = true)
    public PageResponse<ProductSummary> search(String q, String category, BigDecimal minPrice, BigDecimal maxPrice,
                                               Double minRating, String sort, int page, int size) {
        List<String> terms = q == null ? List.of() : List.of(q.toLowerCase(Locale.ROOT).trim().split("\\s+"))
                .stream().filter(t -> !t.isBlank()).toList();

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> where = new ArrayList<>();
            where.add(cb.isTrue(root.get("active")));
            for (String term : terms) {
                String like = "%" + term.replace("%", "").replace("_", "") + "%";
                where.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("brand")), like),
                        cb.like(cb.lower(root.get("category")), like),
                        cb.like(cb.lower(root.get("description")), like)));
            }
            if (category != null && !category.isBlank()) where.add(cb.equal(root.get("category"), category));
            if (minPrice != null) where.add(cb.greaterThanOrEqualTo(root.get("salePrice"), minPrice));
            if (maxPrice != null) where.add(cb.lessThanOrEqualTo(root.get("salePrice"), maxPrice));
            if (minRating != null) where.add(cb.greaterThanOrEqualTo(root.get("rating"), minRating));
            return cb.and(where.toArray(Predicate[]::new));
        };

        Sort order = switch (sort == null ? "" : sort) {
            case "price_asc" -> Sort.by("salePrice").ascending();
            case "price_desc" -> Sort.by("salePrice").descending();
            case "rating" -> Sort.by("rating").descending();
            case "discount" -> Sort.by("discountPercentage").descending();
            case "newest" -> Sort.by("createdAt").descending();
            default -> Sort.by("id").ascending();
        };
        int safeSize = Math.clamp(size, 1, 60);
        Page<Product> result = products.findAll(spec, PageRequest.of(Math.max(page, 0), safeSize, order.and(Sort.by("id"))));
        return new PageResponse<>(Mappers.toSummaries(result.getContent()), result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages());
    }

    /** Lightweight results for the search bar's autocomplete dropdown. */
    @Transactional(readOnly = true)
    public List<ProductSummary> suggest(String q) {
        if (q == null || q.isBlank()) return List.of();
        return search(q, null, null, null, null, "rating", 0, 6).content();
    }

    @Transactional(readOnly = true)
    public HomeResponse home() {
        return new HomeResponse(categories(),
                Mappers.toSummaries(products.findByActiveTrueOrderByRatingDesc(PageRequest.of(0, 8))),
                Mappers.toSummaries(products.findByActiveTrueOrderByDiscountPercentageDesc(PageRequest.of(0, 8))));
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> categories() {
        return products.countByCategory().stream()
                .map(row -> new CategoryDto((String) row[0], (Long) row[1], (String) row[2]))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDetail get(Long id) {
        return Mappers.toDetail(findActive(id));
    }

    @Transactional(readOnly = true)
    public List<ProductSummary> related(Long id) {
        Product p = findActive(id);
        return Mappers.toSummaries(products.findByCategoryAndActiveTrueAndIdNot(p.getCategory(), id, PageRequest.of(0, 4)));
    }

    @Transactional(readOnly = true)
    public List<ProductSummary> mine(User seller) {
        return Mappers.toSummaries(products.findBySellerAndActiveTrueOrderByCreatedAtDesc(seller));
    }

    @Transactional
    public ProductDetail create(User seller, ProductRequest req) {
        Product p = new Product();
        p.setSeller(seller);
        apply(p, req);
        return Mappers.toDetail(products.save(p));
    }

    @Transactional
    public ProductDetail update(User seller, Long id, ProductRequest req) {
        Product p = findOwned(seller, id);
        apply(p, req);
        return Mappers.toDetail(p);
    }

    @Transactional
    public void delete(User seller, Long id) {
        findOwned(seller, id).setActive(false);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> reviews(Long productId) {
        return reviews.findByProductOrderByCreatedAtDesc(findActive(productId)).stream().map(Mappers::toDto).toList();
    }

    @Transactional
    public ReviewDto addReview(User user, Long productId, ReviewRequest req) {
        Product p = findActive(productId);
        if (p.getSeller() != null && Objects.equals(p.getSeller().getId(), user.getId())) {
            throw ApiException.badRequest("You can't review your own listing");
        }
        if (reviews.existsByProductAndUser(p, user)) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already reviewed this product");
        }
        String comment = req.comment() == null ? "" : req.comment().trim();
        Review review = reviews.save(new Review(p, user, user.getName(), req.rating(), comment, Instant.now()));

        // Running average across all reviews (including imported ones).
        int count = p.getReviewCount();
        p.setRating((p.getRating() * count + req.rating()) / (count + 1));
        p.setReviewCount(count + 1);
        return Mappers.toDto(review);
    }

    private void apply(Product p, ProductRequest req) {
        List<String> images = req.images().stream().map(String::trim).filter(s -> !s.isBlank()).toList();
        p.setName(req.name().trim());
        p.setDescription(req.description().trim());
        p.setCategory(req.category().trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", "-"));
        p.setBrand(req.brand() == null || req.brand().isBlank() ? "Generic" : req.brand().trim());
        p.setPrice(req.price());
        p.setDiscountPercentage(req.discountPercentage() == null ? 0 : req.discountPercentage());
        p.setStock(req.stock());
        p.setImages(new ArrayList<>(images));
        p.setThumbnail(images.getFirst());
    }

    private Product findActive(Long id) {
        return products.findById(id).filter(Product::isActive).orElseThrow(() -> ApiException.notFound("Product"));
    }

    private Product findOwned(User seller, Long id) {
        Product p = findActive(id);
        if (p.getSeller() == null || !Objects.equals(p.getSeller().getId(), seller.getId())) {
            throw ApiException.forbidden("You can only manage your own listings");
        }
        return p;
    }
}
