package fyi.petitlang.portfolio.shared;

import java.beans.PropertyEditorSupport;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.InitBinder;

/**
 * Lets controllers take {@code @RequestParam(defaultValue = "fr") Lang lang}.
 * A property editor rather than a converter: when a converter refuses a value,
 * Spring falls back to {@code Enum.valueOf}, which would accept {@code FR}.
 */
@ControllerAdvice
class LangBinding {

    @InitBinder
    void registerLangEditor(WebDataBinder binder) {
        binder.registerCustomEditor(Lang.class, new PropertyEditorSupport() {
            @Override
            public void setAsText(String text) {
                setValue(Lang.fromParam(text));
            }
        });
    }
}
