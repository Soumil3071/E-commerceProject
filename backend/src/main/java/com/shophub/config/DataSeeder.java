package com.shophub.config;

import com.shophub.model.Product;
import com.shophub.model.Review;
import com.shophub.model.Role;
import com.shophub.model.User;
import com.shophub.repo.ProductRepository;
import com.shophub.repo.ReviewRepository;
import com.shophub.repo.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * On first start, loads the product catalog (with real product photos from the DummyJSON CDN)
 * from seed-products.json and creates a demo account.
 */
@Component
public class DataSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    record SeedReview(String name, int rating, String comment, String date) {}

    record SeedProduct(String name, String description, String category, String brand, double price,
                       double discountPercentage, int stock, String thumbnail, List<String> images,
                       List<SeedReview> reviews) {}

    private final ProductRepository products;
    private final ReviewRepository reviews;
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public DataSeeder(ProductRepository products, ReviewRepository reviews, UserRepository users,
                      PasswordEncoder encoder) {
        this.products = products;
        this.reviews = reviews;
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (!users.existsByEmailIgnoreCase("demo@shophub.com")) {
            User demo = new User();
            demo.setName("Demo Shopper");
            demo.setEmail("demo@shophub.com");
            demo.setPasswordHash(encoder.encode("demo123"));
            demo.setPhone("9876543210");
            demo.setAddress("221B Baker Street");
            demo.setCity("Bengaluru");
            demo.setState("Karnataka");
            demo.setZip("560001");
            users.save(demo);
            log.info("Created demo account demo@shophub.com / demo123");
        }

        if (!users.existsByEmailIgnoreCase("admin@shophub.com")) {
            User admin = new User();
            admin.setName("ShopHub Admin");
            admin.setEmail("admin@shophub.com");
            admin.setPasswordHash(encoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            users.save(admin);
            log.info("Created admin account admin@shophub.com / admin123");
        }

        if (products.count() > 0) return;

        List<SeedProduct> seed;
        try (InputStream in = new ClassPathResource("seed-products.json").getInputStream()) {
            seed = JsonMapper.builder().build().readValue(in, new TypeReference<List<SeedProduct>>() {});
        }

        for (SeedProduct s : seed) {
            Product p = new Product();
            p.setName(s.name());
            p.setDescription(s.description());
            p.setCategory(s.category());
            p.setBrand(s.brand());
            p.setPrice(BigDecimal.valueOf(s.price()).setScale(2, java.math.RoundingMode.HALF_UP));
            p.setDiscountPercentage(s.discountPercentage());
            p.setStock(s.stock());
            p.setThumbnail(s.thumbnail());
            p.setImages(new ArrayList<>(s.images()));
            List<SeedReview> rs = s.reviews() == null ? List.of() : s.reviews();
            p.setReviewCount(rs.size());
            p.setRating(rs.stream().mapToInt(SeedReview::rating).average().orElse(0));
            products.save(p);
            for (SeedReview r : rs) {
                Instant at = r.date() == null ? Instant.now() : Instant.parse(r.date());
                reviews.save(new Review(p, null, r.name(), r.rating(), r.comment(), at));
            }
        }
        log.info("Seeded {} products", seed.size());
    }
}
