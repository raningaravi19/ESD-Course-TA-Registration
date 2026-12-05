package com.academicerp.ta.security;

import com.academicerp.ta.config.AppProperties;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2AuthenticationFailureHandler implements AuthenticationFailureHandler {

    private static final Logger log = LoggerFactory.getLogger(OAuth2AuthenticationFailureHandler.class);

    private final AppProperties appProperties;

    public OAuth2AuthenticationFailureHandler(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    @Override
    public void onAuthenticationFailure(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException exception) throws IOException {

        log.warn("Google OAuth2 login failed: {}", exception.getMessage());
        String callbackBase = appProperties.getFrontendUrl().replaceAll("/+$", "") + "/oauth/callback";
        String message = exception.getMessage() != null
                ? exception.getMessage()
                : "Google OAuth 2.0 authentication failed or was cancelled.";

        String redirectUrl = UriComponentsBuilder.fromUriString(callbackBase)
                .queryParam("error", "oauth_failed")
                .queryParam("status", 401)
                .queryParam("message", message)
                .encode(StandardCharsets.UTF_8)
                .toUriString();
        response.sendRedirect(redirectUrl);
    }
}
