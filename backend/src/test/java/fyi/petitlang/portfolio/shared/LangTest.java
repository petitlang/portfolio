package fyi.petitlang.portfolio.shared;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class LangTest {

    @Test
    void noLanguageMeansFrench() {
        assertThat(Lang.fromParam(null)).isEqualTo(Lang.FR);
    }

    @Test
    void readsTheThreeSiteLanguages() {
        assertThat(Lang.fromParam("fr")).isEqualTo(Lang.FR);
        assertThat(Lang.fromParam("en")).isEqualTo(Lang.EN);
        assertThat(Lang.fromParam("zh")).isEqualTo(Lang.ZH);
    }

    @ParameterizedTest
    @ValueSource(strings = {"FR", "de", "", " en"})
    void refusesAnythingElse(String value) {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> Lang.fromParam(value))
                .withMessage("lang must be one of fr, en, zh");
    }

    @Test
    void picksTheMatchingTranslation() {
        var text = new I18nText("Embarqué", "Embedded", "嵌入式");
        assertThat(text.in(Lang.FR)).isEqualTo("Embarqué");
        assertThat(text.in(Lang.EN)).isEqualTo("Embedded");
        assertThat(text.in(Lang.ZH)).isEqualTo("嵌入式");
    }
}
