package fyi.petitlang.portfolio.ops;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/** New positions of some services, as dragged on the admin diagram; saved rounded to whole pixels. */
public record LayoutUpdate(@NotEmpty List<@Valid @NotNull NodePosition> positions) {

    public record NodePosition(@NotBlank String id, double x, double y) {
    }
}
