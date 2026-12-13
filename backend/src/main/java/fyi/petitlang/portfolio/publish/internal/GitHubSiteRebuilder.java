package fyi.petitlang.portfolio.publish.internal;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;

/** Sends a repository_dispatch event; the frontend workflow rebuilds and deploys the site on it. */
public final class GitHubSiteRebuilder implements SiteRebuilder {

    private static final Logger log = LoggerFactory.getLogger(GitHubSiteRebuilder.class);

    private final RestClient github;
    private final String repository;
    private final String token;

    private GitHubSiteRebuilder(RestClient github, String repository, String token) {
        this.github = github;
        this.repository = repository;
        this.token = token;
    }

    /** Without a token, publishing is off: saves still work, the site is just not rebuilt. */
    public static SiteRebuilder of(RestClient github, String repository, String token) {
        if (token == null || token.isBlank()) {
            log.info("Publishing disabled: no GITHUB_DISPATCH_TOKEN, saved content will not rebuild the site");
            return () -> { };
        }
        return new GitHubSiteRebuilder(github, repository, token);
    }

    @Override
    public void requestRebuild() {
        github.post()
                .uri("/repos/" + repository + "/dispatches")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .header(HttpHeaders.ACCEPT, "application/vnd.github+json")
                .header("X-GitHub-Api-Version", "2022-11-28")
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("event_type", "content-changed"))
                .retrieve()
                .toBodilessEntity();
    }
}
