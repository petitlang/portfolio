package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.shared.Lang;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ops")
class OpsController {

    private final OpsService ops;

    OpsController(OpsService ops) {
        this.ops = ops;
    }

    /** The services, how they connect, and each one's status, in one language. */
    @GetMapping("/topology")
    OpsTopology topology(@RequestParam(defaultValue = "fr") Lang lang) {
        return ops.topology(lang);
    }
}
