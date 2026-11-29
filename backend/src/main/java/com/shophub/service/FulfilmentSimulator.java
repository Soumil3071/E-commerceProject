package com.shophub.service;

import com.shophub.model.OrderStatus;
import jakarta.persistence.EntityManager;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.Duration;
import java.time.Instant;

/**
 * Demo stand-in for a warehouse: orders ship 2 minutes after being placed and arrive 5 minutes after.
 * Disable with app.orders.simulate-fulfilment=false.
 */
@Component
@ConditionalOnProperty(name = "app.orders.simulate-fulfilment", havingValue = "true", matchIfMissing = true)
public class FulfilmentSimulator {
    private static final Duration SHIP_AFTER = Duration.ofMinutes(2);
    private static final Duration DELIVER_AFTER = Duration.ofMinutes(5);

    private final EntityManager em;

    public FulfilmentSimulator(EntityManager em) {
        this.em = em;
    }

    @Scheduled(fixedDelay = 20_000)
    @Transactional
    public void advanceOrders() {
        Instant now = Instant.now();
        em.createQuery("update Order o set o.status = :to where o.status = :from and o.createdAt < :before")
                .setParameter("to", OrderStatus.DELIVERED)
                .setParameter("from", OrderStatus.SHIPPED)
                .setParameter("before", now.minus(DELIVER_AFTER))
                .executeUpdate();
        em.createQuery("update Order o set o.status = :to where o.status = :from and o.createdAt < :before")
                .setParameter("to", OrderStatus.SHIPPED)
                .setParameter("from", OrderStatus.PLACED)
                .setParameter("before", now.minus(SHIP_AFTER))
                .executeUpdate();
    }
}
