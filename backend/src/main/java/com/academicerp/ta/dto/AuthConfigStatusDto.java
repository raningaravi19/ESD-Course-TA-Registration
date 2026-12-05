package com.academicerp.ta.dto;

public record AuthConfigStatusDto(
        boolean googleOAuthConfigured,
        String authorizationEndpoint
) {
}
