package com.academicerp.ta.security;

import com.academicerp.ta.config.AppProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class JwtService {

    private final AppProperties appProperties;

    public JwtService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    private SecretKey getSigningKey() {
        byte[] keyBytes = appProperties.getJwtSecret().getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(UserPrincipal principal) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + appProperties.getJwtExpirationMs());

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", principal.role().name());
        claims.put("fullName", principal.fullName());
        if (principal.employeeId() != null) {
            claims.put("employeeId", principal.employeeId());
        }
        if (principal.title() != null) {
            claims.put("title", principal.title());
        }
        if (principal.departmentName() != null) {
            claims.put("departmentName", principal.departmentName());
        }
        if (principal.pictureUrl() != null) {
            claims.put("pictureUrl", principal.pictureUrl());
        }

        return Jwts.builder()
                .claims(claims)
                .subject(principal.email())
                .issuedAt(now)
                .expiration(expiry)
                .signWith(getSigningKey())
                .compact();
    }

    public UserPrincipal parseAndValidateToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String email = claims.getSubject();
            String roleStr = claims.get("role", String.class);
            Role role = Role.valueOf(roleStr);
            String fullName = claims.get("fullName", String.class);
            Number empIdNum = claims.get("employeeId", Number.class);
            Integer employeeId = empIdNum != null ? empIdNum.intValue() : null;
            String title = claims.get("title", String.class);
            String departmentName = claims.get("departmentName", String.class);
            String pictureUrl = claims.get("pictureUrl", String.class);

            return new UserPrincipal(email, fullName, role, employeeId, title, departmentName, pictureUrl);
        } catch (ExpiredJwtException ex) {
            throw new IllegalArgumentException("Your session token has expired. Please sign in again.", ex);
        } catch (JwtException | IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid or malformed authentication token.", ex);
        }
    }
}
