package fyi.petitlang.portfolio.profile;

import java.util.List;
import org.jspecify.annotations.Nullable;

/** Mirrors {@code Profile} in frontend/src/lib/content/types.ts. */
public record Profile(
        String fullName,
        String headline,
        String about,
        String location,
        String openTo,
        String email,
        String phone,
        String linkedinUrl,
        String githubUrl,
        @Nullable Photo photo,
        List<SpokenLanguage> languages) {
}
