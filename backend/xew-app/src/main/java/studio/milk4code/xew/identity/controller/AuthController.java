package studio.milk4code.xew.identity.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.identity.dto.request.CodeRequest;
import studio.milk4code.xew.identity.dto.request.LoginRequest;
import studio.milk4code.xew.identity.dto.response.CodeResponse;
import studio.milk4code.xew.identity.dto.response.LoginResponse;
import studio.milk4code.xew.identity.service.LoginService;

@RestController
@RequestMapping("/api/v1/auth")
class AuthController {
    private final LoginService login;

    AuthController(LoginService login) {
        this.login = login;
    }

    @PostMapping("/codes")
    @ResponseStatus(HttpStatus.ACCEPTED)
    CodeResponse sendCode(@Valid @RequestBody CodeRequest request) {
        return login.sendCode(request);
    }

    @PostMapping("/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return login.login(request);
    }

    @DeleteMapping("/sessions/current")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        login.logout(authorization.substring("Bearer ".length()));
    }
}
