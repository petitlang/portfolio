package fyi.petitlang.portfolio.assets;

/** A stored upload: its key in the bucket and the public URL to use in content. */
public record UploadedAsset(String key, String url, String contentType, long size) {
}
