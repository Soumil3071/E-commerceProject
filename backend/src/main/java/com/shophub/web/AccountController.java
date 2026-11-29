package com.shophub.web;

import com.shophub.config.CurrentUser;
import com.shophub.dto.Dto.*;
import com.shophub.model.User;
import com.shophub.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/account")
public class AccountController {
    private final AuthService auth;

    public AccountController(AuthService auth) {
        this.auth = auth;
    }

    @PutMapping
    public UserDto updateProfile(@CurrentUser User user, @Valid @RequestBody UpdateProfileRequest req) {
        return auth.updateProfile(user, req);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@CurrentUser User user, @Valid @RequestBody ChangePasswordRequest req) {
        auth.changePassword(user, req);
    }
}
