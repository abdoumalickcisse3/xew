package studio.milk4code.xew.event.service;

import java.awt.Color;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import java.util.concurrent.Semaphore;
import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.stream.MemoryCacheImageInputStream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import studio.milk4code.xew.common.error.BusinessException;

/**
 * Les photos sur le disque. Une photo reçue est toujours redessinée : le fichier gardé ne contient que l'image,
 * jamais l'endroit où elle a été prise ni rien de caché dedans.
 */
@Component
class PhotoFiles {
    static final int MAX_SIDE = 2000;
    /** Pour les grilles de photos : un album entier s'ouvre alors avec un petit forfait. */
    static final int SMALL_SIDE = 480;
    /** L'application envoie des photos déjà réduites. Au-delà, l'image prendrait trop de mémoire. */
    private static final long MAX_PIXELS = 25_000_000;
    private final Path folder;
    /** Deux à la fois : une image ouverte pèse bien plus que son fichier. */
    private final Semaphore room = new Semaphore(2);

    record Size(int width, int height) {}

    PhotoFiles(@Value("${xew.photos.folder}") Path folder) throws IOException {
        this.folder = Files.createDirectories(folder.toAbsolutePath());
        ImageIO.setUseCache(false);
    }

    Size save(UUID id, byte[] received) {
        room.acquireUninterruptibly();
        try {
            var image = redraw(open(received), MAX_SIDE);
            // La petite d'abord : quand la grande est là, les deux le sont. Réduite en deux fois, elle reste nette.
            keep(redraw(redraw(image, 2 * SMALL_SIDE), SMALL_SIDE), small(id));
            keep(image, file(id));
            return new Size(image.getWidth(), image.getHeight());
        } catch (IOException e) {
            throw new IllegalStateException("Photo non enregistrée", e);
        } finally {
            room.release();
        }
    }

    /** Une photo reçue avant les petites images n'en a pas : la grande la remplace. */
    Resource read(UUID id, boolean small) {
        return new FileSystemResource(small && Files.exists(small(id)) ? small(id) : file(id));
    }

    void delete(UUID id) {
        try {
            Files.deleteIfExists(file(id));
            Files.deleteIfExists(small(id));
        } catch (IOException e) {
            throw new IllegalStateException("Photo non effacée", e);
        }
    }

    private Path file(UUID id) {
        return folder.resolve(id + ".jpg");
    }

    private Path small(UUID id) {
        return folder.resolve(id + "-petite.jpg");
    }

    private void keep(BufferedImage image, Path to) throws IOException {
        Path draft = Files.createTempFile(folder, "envoi-", ".tmp");
        try {
            write(image, draft);
            Files.move(draft, to, StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(draft);
        }
    }

    /** Lit d'abord les dimensions : une petite image compressée peut en cacher une énorme. */
    private static BufferedImage open(byte[] received) {
        try (var in = new MemoryCacheImageInputStream(new ByteArrayInputStream(received))) {
            var readers = ImageIO.getImageReaders(in);
            if (!readers.hasNext()) throw unreadable();
            ImageReader reader = readers.next();
            try {
                String format = reader.getFormatName().toLowerCase();
                if (!format.equals("jpeg") && !format.equals("png")) throw unreadable();
                reader.setInput(in);
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) throw BusinessException.invalid("Cette photo est trop grande");
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (IOException | IllegalArgumentException | IndexOutOfBoundsException e) {
            throw unreadable();
        }
    }

    private static BufferedImage redraw(BufferedImage source, int side) {
        double scale = Math.min(1, (double) side / Math.max(source.getWidth(), source.getHeight()));
        int width = Math.max(1, (int) Math.round(source.getWidth() * scale)), height = Math.max(1, (int) Math.round(source.getHeight() * scale));
        var target = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        var g = target.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.drawImage(source, 0, 0, width, height, Color.WHITE, null);
        g.dispose();
        return target;
    }

    private static void write(BufferedImage image, Path to) throws IOException {
        var writer = ImageIO.getImageWritersByFormatName("jpeg").next();
        try (var out = ImageIO.createImageOutputStream(to.toFile())) {
            var quality = writer.getDefaultWriteParam();
            quality.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
            quality.setCompressionQuality(0.85f);
            quality.setProgressiveMode(ImageWriteParam.MODE_DEFAULT);
            writer.setOutput(out);
            writer.write(null, new IIOImage(image, null, null), quality);
        } finally {
            writer.dispose();
        }
    }

    private static BusinessException unreadable() {
        return BusinessException.invalid("Je n'arrive pas à lire cette photo. Essaie avec une autre.");
    }
}
