package com.shophub.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    private String phone;
    private String address;
    private String city;
    private String state;
    private String zip;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    // Wrapper types (nullable columns) so ddl-auto=update can add them to an existing database.
    // Rows made before roles existed have null here, and the getters treat null as USER / not blocked.
    @Enumerated(EnumType.STRING)
    private Role role = Role.USER;

    private Boolean blocked = false;

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getZip() { return zip; }
    public void setZip(String zip) { this.zip = zip; }
    public Instant getCreatedAt() { return createdAt; }
    public Role getRole() { return role == null ? Role.USER : role; }
    public void setRole(Role role) { this.role = role; }
    public boolean isAdmin() { return getRole() == Role.ADMIN; }
    public boolean isBlocked() { return Boolean.TRUE.equals(blocked); }
    public void setBlocked(boolean blocked) { this.blocked = blocked; }
}
