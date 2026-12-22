package studio.milk4code.xew.identity.api;

import org.springframework.stereotype.Component;
import studio.milk4code.xew.identity.domain.User;
import studio.milk4code.xew.identity.dto.request.ProfileRequest;
import studio.milk4code.xew.identity.service.ProfileService;

/** Ce que les autres domaines peuvent savoir d'une personne : son prénom et sa langue, rien de plus. */
@Component
public class Profiles {
    private final ProfileService profiles;

    Profiles(ProfileService profiles) {
        this.profiles = profiles;
    }

    /** Vide tant que la personne ne l'a pas donné. */
    public String displayName(CurrentUser user) {
        var name = profiles.get(user).displayName();
        return name == null ? "" : name;
    }

    public boolean choseFrench(CurrentUser user) {
        return profiles.get(user).language() == User.Language.FR;
    }

    public void rename(CurrentUser user, String displayName) {
        profiles.update(user, new ProfileRequest(displayName, null));
    }
}
