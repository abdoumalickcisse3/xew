package studio.milk4code.xew.event.service;

import static java.nio.charset.StandardCharsets.ISO_8859_1;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.common.error.BusinessException;

/** Ce qui est dit à la voix, à côté des photos. Le type vient des premiers octets, jamais de ce que dit le téléphone. */
@Component
class VoiceFiles {
    /** Une minute de voix, même mal compressée. */
    static final int ONE_MINUTE = 2_000_000;
    private final Path folder;

    VoiceFiles(@Value("${xew.photos.folder}") Path folder) throws IOException {
        this.folder = Files.createDirectories(folder.toAbsolutePath());
    }

    /** Le type du son gardé : WebM sur Android, MP4 sur iPhone. */
    String save(UUID id, byte[] received, int maxBytes) {
        if (received.length > maxBytes) throw BusinessException.invalid("Ce message est trop long. Quelques phrases suffisent.");
        String type = typeOf(received);
        try {
            Files.write(file(id), received);
        } catch (IOException e) {
            throw new IllegalStateException("Voix non enregistrée", e);
        }
        return type;
    }

    Resource read(UUID id) {
        return new FileSystemResource(file(id));
    }

    void delete(UUID id) {
        try {
            Files.deleteIfExists(file(id));
        } catch (IOException e) {
            throw new IllegalStateException("Voix non effacée", e);
        }
    }

    private Path file(UUID id) {
        return folder.resolve(id + ".voix");
    }

    private static String typeOf(byte[] b) {
        if (b.length > 12 && (b[0] & 0xFF) == 0x1A && (b[1] & 0xFF) == 0x45 && (b[2] & 0xFF) == 0xDF && (b[3] & 0xFF) == 0xA3) return "audio/webm";
        if (b.length > 12 && new String(b, 4, 4, ISO_8859_1).equals("ftyp")) return "audio/mp4";
        throw BusinessException.invalid("Ce message est illisible. Il faut l'enregistrer de nouveau.");
    }
}
