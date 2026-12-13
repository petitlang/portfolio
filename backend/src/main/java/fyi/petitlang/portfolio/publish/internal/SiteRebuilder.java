package fyi.petitlang.portfolio.publish.internal;

/** Asks for the static site to be rebuilt; throws when the request is refused. */
public interface SiteRebuilder {

    void requestRebuild();
}
