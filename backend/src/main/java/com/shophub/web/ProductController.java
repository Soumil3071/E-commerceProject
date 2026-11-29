package com.shophub.web;

import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.*;
import com.shophub.model.User;
import com.shophub.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProductController {
    private final ProductService products;

    public ProductController(ProductService products) {
        this.products = products;
    }

    @GetMapping("/home")
    public HomeResponse home() {
        return products.home();
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return products.categories();
    }

    /** e.g. /api/products?q=iphone&category=smartphones&minPrice=100&sort=price_asc&page=0&size=12 */
    @GetMapping("/products")
    public PageResponse<ProductSummary> search(@RequestParam(required = false) String q,
                                               @RequestParam(required = false) String category,
                                               @RequestParam(required = false) BigDecimal minPrice,
                                               @RequestParam(required = false) BigDecimal maxPrice,
                                               @RequestParam(required = false) Double minRating,
                                               @RequestParam(required = false) String sort,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "12") int size) {
        return products.search(q, category, minPrice, maxPrice, minRating, sort, page, size);
    }

    @GetMapping("/products/suggest")
    public List<ProductSummary> suggest(@RequestParam String q) {
        return products.suggest(q);
    }

    @GetMapping("/products/mine")
    public List<ProductSummary> mine(@CurrentUser User user) {
        return products.mine(user);
    }

    @GetMapping("/products/{id}")
    public ProductDetail get(@PathVariable Long id) {
        return products.get(id);
    }

    @GetMapping("/products/{id}/related")
    public List<ProductSummary> related(@PathVariable Long id) {
        return products.related(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDetail create(@CurrentUser User user, @Valid @RequestBody ProductRequest req) {
        return products.create(user, req);
    }

    @PutMapping("/products/{id}")
    public ProductDetail update(@CurrentUser User user, @PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return products.update(user, id, req);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@CurrentUser User user, @PathVariable Long id) {
        products.delete(user, id);
    }

    @GetMapping("/products/{id}/reviews")
    public List<ReviewDto> reviews(@PathVariable Long id) {
        return products.reviews(id);
    }

    @PostMapping("/products/{id}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDto addReview(@CurrentUser User user, @PathVariable Long id, @Valid @RequestBody ReviewRequest req) {
        return products.addReview(user, id, req);
    }
}
