package fyi.petitlang.portfolio.project;

import java.util.List;

/** A titled part of a project page. */
public record Section(String heading, List<String> paragraphs) {
}
