package studio.milk4code.xew.event.controller;

import java.time.Duration;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import studio.milk4code.xew.event.service.GuestWordService;
import studio.milk4code.xew.event.service.PhotoService;

/** Les photos s'ouvrent avec leur adresse, impossible à deviner, comme l'invitation elle-même. */
@RestController
class PublicPhotoController {
    private final PhotoService photos;
    private final GuestWordService words;

    PublicPhotoController(PhotoService photos, GuestWordService words) {
        this.photos = photos;
        this.words = words;
    }

    /** La voix d'un invité. Spring sait en envoyer un morceau, ce que l'iPhone exige pour lire un son. */
    @GetMapping("/api/v1/public/words/{id}")
    ResponseEntity<Resource> listen(@PathVariable UUID id) {
        var voice = words.listen(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(voice.type())).cacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePrivate()).body(voice.sound());
    }

    @GetMapping(value = "/api/v1/public/photos/{id}", produces = MediaType.IMAGE_JPEG_VALUE)
    ResponseEntity<Resource> get(@PathVariable UUID id, @RequestParam(defaultValue = "false") boolean small) {
        // Une photo ne change jamais. Un jour de cache seulement, pour qu'une photo effacée disparaisse aussi des téléphones.
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).cacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePrivate()).body(photos.read(id, small));
    }
}
