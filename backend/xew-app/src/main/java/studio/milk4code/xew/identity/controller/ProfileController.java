package studio.milk4code.xew.identity.controller;

import io.swagger.v3.oas.annotations.Parameter;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.identity.dto.request.ProfileRequest;
import studio.milk4code.xew.identity.dto.response.UserResponse;
import studio.milk4code.xew.identity.service.ProfileService;

@RestController
@RequestMapping("/api/v1/me")
class ProfileController {
    private final ProfileService profiles;

    ProfileController(ProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping
    UserResponse get(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user) {
        return profiles.get(user);
    }

    @PatchMapping
    UserResponse update(@Parameter(hidden = true) @AuthenticationPrincipal CurrentUser user, @Valid @RequestBody ProfileRequest request) {
        return profiles.update(user, request);
    }
}
