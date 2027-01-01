package fyi.petitlang.portfolio.project;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

/** The number of a step: one value, or a change from before to after. */
@Schema(oneOf = {JournalHighlight.JournalValue.class, JournalHighlight.JournalChange.class})
public sealed interface JournalHighlight {

    record JournalValue(String label, String value) implements JournalHighlight {
    }

    record JournalChange(String label, JournalFigure before, JournalFigure after) implements JournalHighlight {
    }

    /** {@code amount} sets the length of the bar; {@code text} is what the visitor reads. */
    record JournalFigure(BigDecimal amount, String text) {
    }
}
