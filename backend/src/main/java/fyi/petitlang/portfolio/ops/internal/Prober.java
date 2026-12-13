package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.ProbeOutcome;
import java.net.URI;

/** Checks one public URL. Never throws: a failure is an outcome with a short reason. */
public interface Prober {

    ProbeOutcome probe(URI url);
}
