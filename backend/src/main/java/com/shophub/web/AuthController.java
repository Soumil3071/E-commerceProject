package com.shophub.web;

import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.*;
import com.shophub.model.User;
import com.shophub.service.AuthService;
import com.shophub.service.Mappers;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse signup(@Valid @RequestBody SignupRequest req) {
        return auth.signup(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String header) {
        auth.logout(header);
    }

    @GetMapping("/me")
    public UserDto me(@CurrentUser User user) {
        return Mappers.toDto(user);
    }
}
