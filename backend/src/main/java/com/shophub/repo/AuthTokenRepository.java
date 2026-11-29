package com.shophub.repo;

import com.shophub.model.AuthToken;
import com.shophub.model.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AuthTokenRepository extends JpaRepository<AuthToken, String> {
    @EntityGraph(attributePaths = "user")
    Optional<AuthToken> findWithUserByToken(String token);

    /** Signs a user out everywhere (used when an admin blocks them). */
    void deleteByUser(User user);
}
