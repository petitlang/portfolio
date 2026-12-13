package fyi.petitlang.portfolio.assets;

/** Where uploaded files go: Cloudflare R2 in production, memory in tests. */
public interface ObjectStorage {

    void put(String key, String contentType, byte[] bytes);
}
