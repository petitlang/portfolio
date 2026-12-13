package fyi.petitlang.portfolio.assets;

import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Uploads of images and PDFs for the site's content. */
@RestController
@RequestMapping("/api/v1/admin/assets")
class AssetsAdminController {

    private final AssetService assets;

    AssetsAdminController(AssetService assets) {
        this.assets = assets;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    UploadedAsset upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.getSize() > AssetService.MAX_BYTES) {
            throw AssetService.tooLarge();
        }
        return assets.upload(file.getBytes(), file.getContentType());
    }
}
