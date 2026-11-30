package com.shophub.repo;

import com.shophub.model.Order;
import com.shophub.model.OrderStatus;
import com.shophub.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByCreatedAtDesc(User user);
    Optional<Order> findByIdAndUser(Long id, User user);

    // ----- Admin -----
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
    List<Order> findTop5ByOrderByCreatedAtDesc();
    long countByStatus(OrderStatus status);

    /** Money from every order that was not cancelled. Null when there are no such orders. */
    @Query("select sum(o.total) from Order o where o.status <> :excluded")
    BigDecimal sumTotalExcluding(@Param("excluded") OrderStatus excluded);

    /** Rows of [user id, number of orders]. */
    @Query("select o.user.id, count(o) from Order o group by o.user.id")
    List<Object[]> countPerUser();
}
