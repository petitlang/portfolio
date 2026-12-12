package fyi.petitlang.portfolio.shared;

import org.springframework.core.convert.converter.Converter;
import org.springframework.stereotype.Component;

/** Lets controllers take {@code @RequestParam(defaultValue = "fr") Lang lang}. */
@Component
class LangConverter implements Converter<String, Lang> {

    @Override
    public Lang convert(String source) {
        return Lang.fromParam(source);
    }
}
