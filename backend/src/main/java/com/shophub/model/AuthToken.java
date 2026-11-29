package com.shophub.model;

import jakarta.persistence.*;
import java.time.Instant;

/** Opaque session token handed to the client at sign-in and sent back as "Authorization: Bearer ...". */
@Entity
@Table(name = "auth_tokens")
public class AuthToken {
    @Id
    private String token;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User user;

    private Instant createdAt = Instant.now();

    public AuthToken() {}

    public AuthToken(String token, User user) {
        this.token = token;
        this.user = user;
    }

    public String getToken() { return token; }
    public User getUser() { return user; }
    public Instant getCreatedAt() { return createdAt; }
}
