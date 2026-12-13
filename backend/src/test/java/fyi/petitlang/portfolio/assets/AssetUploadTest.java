package fyi.petitlang.portfolio.assets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.anonymous;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.support.FakeObjectStorage;
import fyi.petitlang.portfolio.support.TestDoubles;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Uploads are checked by their bytes, bounded in size, and stored under a dated, unguessable key. */
@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, TestDoubles.class})
@ActiveProfiles("test")
@WithMockUser(username = "admin", roles = "ADMIN")
class AssetUploadTest {

    static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n', 0, 0, 0, 13};
    static final byte[] PDF = "%PDF-1.7\n%stuff".getBytes(StandardCharsets.US_ASCII);

    @Autowired MockMvc mvc;
    @Autowired FakeObjectStorage storage;

    @BeforeEach
    void reset() {
        storage.reset();
    }

    MockHttpServletResponse upload(MockMultipartFile file) throws Exception {
        return mvc.perform(multipart("/api/v1/admin/assets").file(file).with(csrf())).andReturn().getResponse();
    }

    @Test
    void aPngIsStoredUnderADatedKey() throws Exception {
        var response = upload(new MockMultipartFile("file", "me.png", "image/png", PNG));

        assertThat(response.getStatus()).isEqualTo(201);
        String body = response.getContentAsString(StandardCharsets.UTF_8);
        String key = JsonPath.read(body, "$.key");
        assertThat(key).matches("assets/2026/[0-9a-f-]{36}\\.png");
        assertThat((String) JsonPath.read(body, "$.url")).isEqualTo("https://assets.example.test/" + key);
        assertThat((Integer) JsonPath.read(body, "$.size")).isEqualTo(PNG.length);
        assertThat(storage.objects().get(key).contentType()).isEqualTo("image/png");
        assertThat(storage.objects().get(key).bytes()).isEqualTo(PNG);
    }

    @Test
    void aPdfNamedLikeAnImageIsRefused() throws Exception {
        var response = upload(new MockMultipartFile("file", "me.png", "image/png", PDF));
        assertThat(response.getStatus()).isEqualTo(400);
        assertThat(storage.objects()).isEmpty();
    }

    @Test
    void otherKindsOfFilesAreRefused() throws Exception {
        var response = upload(new MockMultipartFile("file", "notes.txt", "text/plain", "hello".getBytes()));
        assertThat(response.getStatus()).isEqualTo(400);
    }

    @Test
    void filesAboveFiveMegabytesAreRefused() throws Exception {
        byte[] big = Arrays.copyOf(PNG, 6 * 1024 * 1024);
        var response = upload(new MockMultipartFile("file", "big.png", "image/png", big));
        assertThat(response.getStatus()).isEqualTo(413);
        assertThat(storage.objects()).isEmpty();
    }

    @Test
    void visitorsCannotUpload() throws Exception {
        var response = mvc.perform(multipart("/api/v1/admin/assets")
                        .file(new MockMultipartFile("file", "me.png", "image/png", PNG)).with(csrf()).with(anonymous()))
                .andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(401);
    }
}
