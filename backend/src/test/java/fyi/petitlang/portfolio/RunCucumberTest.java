package fyi.petitlang.portfolio;

import static io.cucumber.junit.platform.engine.Constants.GLUE_PROPERTY_NAME;
import static io.cucumber.junit.platform.engine.Constants.PLUGIN_PROPERTY_NAME;

import org.junit.platform.suite.api.ConfigurationParameter;
import org.junit.platform.suite.api.IncludeEngines;
import org.junit.platform.suite.api.SelectClasspathResource;
import org.junit.platform.suite.api.Suite;

/** Runs every Gherkin scenario in src/test/resources/features against the API on a random port. */
@Suite
@IncludeEngines("cucumber")
@SelectClasspathResource("features")
@ConfigurationParameter(key = GLUE_PROPERTY_NAME, value = "fyi.petitlang.portfolio.bdd")
@ConfigurationParameter(key = PLUGIN_PROPERTY_NAME,
        value = "summary,html:target/cucumber-report.html,json:target/cucumber-report.json")
public class RunCucumberTest {
}
