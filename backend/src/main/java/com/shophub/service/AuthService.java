package com.shophub.service;

import com.shophub.config.ApiException;
import com.shophub.dto.Dto.*;
import com.shophub.model.AuthToken;
import com.shophub.model.User;
import com.shophub.repo.AuthTokenRepository;
import com.shophub.repo.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class AuthService {
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository users;
    private final AuthTokenRepository tokens;
    private final PasswordEncoder encoder;

    public AuthService(UserRepository users, AuthTokenRepository tokens, PasswordEncoder encoder) {
        this.users = users;
        this.tokens = tokens;
        this.encoder = encoder;
    }

    @Transactional
    public AuthResponse signup(SignupRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(req.password()));
        users.save(user);
        return issueToken(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        User user = users.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (user.isBlocked()) {
            throw ApiException.forbidden("This account has been blocked. Please contact support.");
        }
        return issueToken(user);
    }

    @Transactional
    public void logout(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            tokens.deleteById(authorizationHeader.substring(7).trim());
        }
    }

    @Transactional
    public UserDto updateProfile(User user, UpdateProfileRequest req) {
        User u = users.findById(user.getId()).orElseThrow(ApiException::unauthorized);
        u.setName(req.name().trim());
        u.setPhone(blankToNull(req.phone()));
        u.setAddress(blankToNull(req.address()));
        u.setCity(blankToNull(req.city()));
        u.setState(blankToNull(req.state()));
        u.setZip(blankToNull(req.zip()));
        return Mappers.toDto(u);
    }

    @Transactional
    public void changePassword(User user, ChangePasswordRequest req) {
        User u = users.findById(user.getId()).orElseThrow(ApiException::unauthorized);
        if (!encoder.matches(req.currentPassword(), u.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        u.setPasswordHash(encoder.encode(req.newPassword()));
    }

    private AuthResponse issueToken(User user) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokens.save(new AuthToken(token, user));
        return new AuthResponse(token, Mappers.toDto(user));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
