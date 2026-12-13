package fyi.petitlang.portfolio.publish;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withNoContent;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withUnauthorizedRequest;

import fyi.petitlang.portfolio.publish.internal.GitHubSiteRebuilder;
import fyi.petitlang.portfolio.publish.internal.RebuildCoalescer;
import fyi.petitlang.portfolio.publish.internal.SiteRebuilder;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.client.ResponseActions;
import org.springframework.web.client.RestClient;

/** The repository_dispatch call that makes GitHub Actions rebuild the static site. */
@ExtendWith(OutputCaptureExtension.class)
class GitHubSiteRebuilderTest {

    static final Instant T0 = Instant.parse("2026-12-01T10:00:00Z");
    static final String DISPATCHES = "https://api.github.com/repos/petitlang/portfolio/dispatches";

    final RestClient.Builder builder = RestClient.builder().baseUrl("https://api.github.com");
    final MockRestServiceServer github = MockRestServiceServer.bindTo(builder).build();
    final SiteRebuilder rebuilder = GitHubSiteRebuilder.of(builder.build(), "petitlang/portfolio", "test-token");

    ResponseActions expectDispatch() {
        return github.expect(requestTo(DISPATCHES))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer test-token"))
                .andExpect(header("Accept", "application/vnd.github+json"))
                .andExpect(header("X-GitHub-Api-Version", "2022-11-28"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().json("{\"event_type\":\"content-changed\"}", true));
    }

    @Test
    void asksGitHubForARebuild() {
        expectDispatch().andRespond(withNoContent());
        rebuilder.requestRebuild();
        github.verify();
    }

    @Test
    void aRefusedCallStaysInsideAndIsRetriedAfterAQuietMinute(CapturedOutput output) {
        expectDispatch().andRespond(withUnauthorizedRequest());
        expectDispatch().andRespond(withNoContent());
        var coalescer = new RebuildCoalescer(rebuilder, Duration.ofSeconds(60), Duration.ofMinutes(5));
        coalescer.changed(T0);

        assertThat(coalescer.flushIfDue(T0.plusSeconds(60))).isFalse();
        assertThat(coalescer.flushIfDue(T0.plusSeconds(65))).isFalse();
        assertThat(coalescer.flushIfDue(T0.plusSeconds(120))).isTrue();

        github.verify();
        assertThat(output.getAll()).contains("401").doesNotContain("test-token");
    }

    @Test
    void withoutATokenNothingIsSent() {
        var disabled = GitHubSiteRebuilder.of(builder.build(), "petitlang/portfolio", "");
        disabled.requestRebuild();
        github.verify();
    }
}
