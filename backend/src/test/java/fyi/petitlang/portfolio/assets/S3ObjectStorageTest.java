package fyi.petitlang.portfolio.assets;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.assets.internal.S3ObjectStorage;
import java.net.URI;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import software.amazon.awssdk.core.sync.ResponseTransformer;
import software.amazon.awssdk.services.s3.S3Client;

/** The real S3 code against an S3-compatible server, as R2 is. */
@Testcontainers
class S3ObjectStorageTest {

    @Container
    static final GenericContainer<?> S3 = new GenericContainer<>("adobe/s3mock:5.2.3").withExposedPorts(9090);

    @Test
    void storesTheBytesAndTheirType() {
        URI endpoint = URI.create("http://" + S3.getHost() + ":" + S3.getMappedPort(9090));
        S3Client client = S3ObjectStorage.client(endpoint, "test-key", "test-secret");
        client.createBucket(b -> b.bucket("assets-test"));
        var storage = new S3ObjectStorage(client, "assets-test");

        storage.put("assets/2026/a.pdf", "application/pdf", "%PDF-1.7".getBytes());

        var stored = client.getObject(r -> r.bucket("assets-test").key("assets/2026/a.pdf"),
                ResponseTransformer.toBytes());
        assertThat(stored.asUtf8String()).isEqualTo("%PDF-1.7");
        assertThat(stored.response().contentType()).isEqualTo("application/pdf");
    }
}
