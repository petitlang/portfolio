package fyi.petitlang.portfolio.assets;

import fyi.petitlang.portfolio.assets.internal.AssetsProperties;
import java.time.Clock;
import java.time.ZoneOffset;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/** Checks an upload by its bytes and size, then stores it under a dated, unguessable key. */
@Service
public class AssetService {

    static final long MAX_BYTES = 5L * 1024 * 1024;

    private final ObjectStorage storage;
    private final AssetsProperties properties;
    private final Clock clock;

    AssetService(ObjectStorage storage, AssetsProperties properties, Clock clock) {
        this.storage = storage;
        this.properties = properties;
        this.clock = clock;
    }

    public UploadedAsset upload(byte[] bytes, @Nullable String declaredType) {
        if (bytes.length > MAX_BYTES) {
            throw tooLarge();
        }
        FileType actual = FileType.sniff(bytes).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "only PNG, JPEG, WebP and PDF files are accepted"));
        if (declaredType == null || FileType.declared(declaredType).filter(actual::equals).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "the file's content does not match its type");
        }
        int year = clock.instant().atZone(ZoneOffset.UTC).getYear();
        String key = "assets/" + year + "/" + UUID.randomUUID() + "." + actual.extension;
        storage.put(key, actual.contentType, bytes);
        return new UploadedAsset(key, properties.publicBaseUrl() + "/" + key, actual.contentType, bytes.length);
    }

    static ResponseStatusException tooLarge() {
        return new ResponseStatusException(HttpStatus.valueOf(413), "files may be at most 5 MB");
    }
}
