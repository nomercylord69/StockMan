package com.example.order_inventory_system.auth;

import com.example.order_inventory_system.auth.dto.AuthResponse;
import com.example.order_inventory_system.auth.dto.LoginRequest;
import com.example.order_inventory_system.auth.dto.RegisterRequest;
import com.example.order_inventory_system.common.ConflictException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder passwords,
                       AuthenticationManager authenticationManager, JwtService jwt) {
        this.users = users; this.passwords = passwords;
        this.authenticationManager = authenticationManager; this.jwt = jwt;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (users.existsByEmailIgnoreCase(request.email())) throw new ConflictException("An account with this email already exists.");
        AppUser user = users.save(new AppUser(request.fullName(), request.email(),
                passwords.encode(request.password()), Role.CUSTOMER));
        return response(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        AppUser user = users.findByEmailIgnoreCase(request.email()).orElseThrow();
        return response(user);
    }

    private AuthResponse response(AppUser user) {
        return new AuthResponse(jwt.issue(user), "Bearer", jwt.getExpirationSeconds(),
                user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }
}
