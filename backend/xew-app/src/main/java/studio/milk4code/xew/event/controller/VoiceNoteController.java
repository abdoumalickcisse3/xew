package studio.milk4code.xew.event.controller;

import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import studio.milk4code.xew.event.api.EventDetails;
import studio.milk4code.xew.event.dto.response.SheetSentResponse;
import studio.milk4code.xew.event.dto.response.VoiceNoteResponse;
import studio.milk4code.xew.event.service.VoiceNoteService;

/** Les fêtes racontées à la voix : tout le monde peut en laisser une, seule l'équipe Xew les écoute. */
@RestController
class VoiceNoteController {
    private final VoiceNoteService notes;

    VoiceNoteController(VoiceNoteService notes) {
        this.notes = notes;
    }

    @PostMapping(value = "/api/v1/public/voice-notes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    void leave(@RequestParam String phone, @RequestPart MultipartFile voice) throws IOException {
        notes.leave(phone, voice.getBytes());
    }

    @GetMapping("/api/v1/admin/voice-notes")
    List<VoiceNoteResponse> waiting() {
        return notes.waiting();
    }

    @GetMapping("/api/v1/admin/voice-notes/{id}")
    VoiceNoteResponse get(@PathVariable UUID id) {
        return notes.get(id);
    }

    @GetMapping("/api/v1/admin/voice-notes/{id}/sound")
    ResponseEntity<Resource> listen(@PathVariable UUID id) {
        var sound = notes.listen(id);
        return ResponseEntity.ok().contentType(MediaType.parseMediaType(sound.type())).cacheControl(CacheControl.noStore()).body(sound.content());
    }

    @PostMapping("/api/v1/admin/voice-notes/{id}/event")
    @ResponseStatus(HttpStatus.CREATED)
    SheetSentResponse fill(@PathVariable UUID id, @Valid @RequestBody EventDetails details) {
        return notes.fill(id, details);
    }

    @DeleteMapping("/api/v1/admin/voice-notes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id) {
        notes.remove(id);
    }
}
