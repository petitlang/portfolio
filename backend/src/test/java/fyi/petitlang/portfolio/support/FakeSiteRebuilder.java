package fyi.petitlang.portfolio.support;

import fyi.petitlang.portfolio.publish.internal.SiteRebuilder;
import java.util.concurrent.atomic.AtomicInteger;

/** Counts rebuild requests instead of calling GitHub. */
public class FakeSiteRebuilder implements SiteRebuilder {

    private final AtomicInteger requests = new AtomicInteger();

    @Override
    public void requestRebuild() {
        requests.incrementAndGet();
    }

    public int requests() {
        return requests.get();
    }

    public void reset() {
        requests.set(0);
    }
}
