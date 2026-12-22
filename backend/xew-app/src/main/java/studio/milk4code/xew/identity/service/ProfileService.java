package studio.milk4code.xew.identity.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import studio.milk4code.xew.common.error.BusinessException;
import studio.milk4code.xew.identity.api.CurrentUser;
import studio.milk4code.xew.identity.domain.User;
import studio.milk4code.xew.identity.dto.request.ProfileRequest;
import studio.milk4code.xew.identity.dto.response.UserResponse;
import studio.milk4code.xew.identity.repository.UserRepository;

@Service
@Transactional
public class ProfileService {
    private final UserRepository users;

    ProfileService(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public UserResponse get(CurrentUser current) {
        return UserResponse.from(find(current));
    }

    public UserResponse update(CurrentUser current, ProfileRequest request) {
        var user = find(current);
        user.update(request.displayName(), request.language());
        return UserResponse.from(user);
    }

    private User find(CurrentUser current) {
        if (current.id() == null) throw BusinessException.notFound("L'équipe Xew n'a pas de profil client");
        return users.findById(current.id()).orElseThrow(() -> BusinessException.notFound("Compte introuvable"));
    }
}
