package fyi.petitlang.portfolio.bdd;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import fyi.petitlang.portfolio.publish.internal.RebuildCoalescer;
import fyi.petitlang.portfolio.support.FakeSiteRebuilder;
import fyi.petitlang.portfolio.support.MutableClock;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.time.Duration;

/** Steps about rebuilding the static site after content changes. */
public class PublishSteps {

    private final AdminSteps admin;
    private final RebuildCoalescer coalescer;
    private final FakeSiteRebuilder rebuilder;
    private final MutableClock clock;

    public PublishSteps(AdminSteps admin, RebuildCoalescer coalescer, FakeSiteRebuilder rebuilder, MutableClock clock) {
        this.admin = admin;
        this.coalescer = coalescer;
        this.rebuilder = rebuilder;
        this.clock = clock;
    }

    @Given("everything saved earlier has been published")
    public void everythingSavedEarlierHasBeenPublished() {
        clock.advance(Duration.ofHours(1));
        coalescer.flushIfDue(clock.instant());
        rebuilder.reset();
    }

    @When("I save the profile {int} times, {int} seconds apart")
    public void iSaveTheProfileTimes(int times, int seconds) {
        int before = coalescer.waitingChanges();
        for (int i = 0; i < times; i++) {
            if (i > 0) {
                clock.advance(Duration.ofSeconds(seconds));
            }
            admin.iSetInAsTheAdmin("$.phone", "+33 6 00 00 00 0" + i, "/api/v1/admin/profile");
        }
        // Content changes reach the publisher after commit, on another thread.
        await().atMost(Duration.ofSeconds(5)).until(() -> coalescer.waitingChanges() >= before + times);
    }

    /** Content changes reach the publisher after commit, on another thread. */
    @Then("{int} change(s) wait(s) for the publisher")
    public void changesWaitForThePublisher(int count) {
        await().atMost(Duration.ofSeconds(5)).until(() -> coalescer.waitingChanges() >= count);
        assertThat(coalescer.waitingChanges()).isEqualTo(count);
    }

    @When("the clock moves on {int} seconds")
    public void theClockMovesOn(int seconds) {
        clock.advance(Duration.ofSeconds(seconds));
    }

    @When("the publisher checks for due rebuilds")
    public void thePublisherChecks() {
        coalescer.flushIfDue(clock.instant());
    }

    @Then("{int} site rebuild(s) has/have been requested")
    public void siteRebuildsHaveBeenRequested(int count) {
        assertThat(rebuilder.requests()).isEqualTo(count);
    }
}
