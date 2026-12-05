package com.academicerp.ta.security;

import com.academicerp.ta.config.AppProperties;
import com.academicerp.ta.exception.ForbiddenOperationException;
import com.academicerp.ta.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private static final Logger log = LoggerFactory.getLogger(OAuth2AuthenticationSuccessHandler.class);

    private final AuthService authService;
    private final JwtService jwtService;
    private final AppProperties appProperties;

    public OAuth2AuthenticationSuccessHandler(
            AuthService authService,
            JwtService jwtService,
            AppProperties appProperties) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.appProperties = appProperties;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) throws IOException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String picture = oAuth2User.getAttribute("picture");

        String callbackBase = appProperties.getFrontendUrl().replaceAll("/+$", "") + "/oauth/callback";

        try {
            UserPrincipal principal = authService.resolveUserPrincipal(email, name, picture);
            String jwt = jwtService.generateToken(principal);
            log.info("Google OAuth2 login succeeded for {} with role {}", principal.email(), principal.role());

            String redirectUrl = callbackBase + "#token=" + jwt;
            response.sendRedirect(redirectUrl);
        } catch (ForbiddenOperationException ex) {
            log.warn("Google OAuth2 login denied (403 Forbidden) for email {}: {}", email, ex.getMessage());
            String redirectUrl = UriComponentsBuilder.fromUriString(callbackBase)
                    .queryParam("error", "forbidden")
                    .queryParam("status", 403)
                    .queryParam("message", ex.getMessage())
                    .encode(StandardCharsets.UTF_8)
                    .toUriString();
            response.sendRedirect(redirectUrl);
        }
    }
}
