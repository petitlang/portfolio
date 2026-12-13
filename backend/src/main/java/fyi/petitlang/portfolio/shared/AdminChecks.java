package fyi.petitlang.portfolio.shared;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/** The checks every admin edit makes: 404 for an unknown id, 409 for a taken one, 400 for a changed one. */
public final class AdminChecks {

    private AdminChecks() {
    }

    public static <E> E existing(JpaRepository<E, String> repository, String id, String what) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("No " + what + " '" + id + "'"));
    }

    public static void ensureNew(JpaRepository<?, String> repository, String id, String what) {
        if (repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "a " + what + " '" + id + "' already exists");
        }
    }

    public static void sameId(String inUrl, String inBody) {
        if (!inUrl.equals(inBody)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "the id cannot change: it must match the URL");
        }
    }
}
