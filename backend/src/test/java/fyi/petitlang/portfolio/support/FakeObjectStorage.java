package fyi.petitlang.portfolio.support;

import fyi.petitlang.portfolio.assets.ObjectStorage;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Keeps uploads in memory instead of sending them to R2. */
public class FakeObjectStorage implements ObjectStorage {

    public record Stored(String contentType, byte[] bytes) {
    }

    private final Map<String, Stored> objects = new ConcurrentHashMap<>();

    @Override
    public void put(String key, String contentType, byte[] bytes) {
        objects.put(key, new Stored(contentType, bytes.clone()));
    }

    public Map<String, Stored> objects() {
        return objects;
    }

    public void reset() {
        objects.clear();
    }
}
