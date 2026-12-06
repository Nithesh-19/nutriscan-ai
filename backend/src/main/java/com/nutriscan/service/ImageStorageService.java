package com.nutriscan.service;

import com.nutriscan.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
public class ImageStorageService {

    private static final Map<String, String> MIME_TO_EXT = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final Path rootLocation;

    public ImageStorageService(@Value("${nutriscan.storage.upload-dir:uploads}") String uploadDir) {
        this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public String storeMealImage(Long userId, MultipartFile file, String normalizedMimeType) {
        String ext = MIME_TO_EXT.getOrDefault(normalizedMimeType, ".jpg");
        String filename = UUID.randomUUID() + ext;
        Path userDir = rootLocation.resolve("user-" + userId).normalize();

        try {
            Files.createDirectories(userDir);
            Path target = userDir.resolve(filename).normalize();
            if (!target.startsWith(userDir)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PATH", "Invalid storage path.");
            }
            Files.write(target, file.getBytes());
            return "/uploads/user-" + userId + "/" + filename;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "IMAGE_STORAGE_FAILED",
                    "Could not store the uploaded meal image.", ex);
        }
    }
}
