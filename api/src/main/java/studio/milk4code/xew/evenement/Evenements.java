package studio.milk4code.xew.evenement;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import studio.milk4code.xew.evenement.Evenement.Etat;
import tools.jackson.databind.json.JsonMapper;

@Repository
class Evenements {
    private final JdbcClient jdbc;
    private final JsonMapper json;

    Evenements(JdbcClient jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    void creer(UUID id, String slug, Fiche fiche) {
        jdbc.sql("INSERT INTO evenement (id, slug, etat, fiche) VALUES (?, ?, 'BROUILLON', ?::jsonb)")
                .params(id, slug, json.writeValueAsString(fiche)).update();
    }

    void modifier(UUID id, Fiche fiche) {
        jdbc.sql("UPDATE evenement SET fiche = ?::jsonb, modifie_le = now() WHERE id = ?")
                .params(json.writeValueAsString(fiche), id).update();
    }

    void changerEtat(UUID id, Etat etat) {
        jdbc.sql("UPDATE evenement SET etat = ?, modifie_le = now() WHERE id = ?").params(etat.name(), id).update();
    }

    List<Evenement> tous() {
        return jdbc.sql("SELECT * FROM evenement ORDER BY cree_le DESC LIMIT 200").query(this::lire).list();
    }

    Optional<Evenement> parId(UUID id) {
        return jdbc.sql("SELECT * FROM evenement WHERE id = ?").param(id).query(this::lire).optional();
    }

    Optional<Evenement> publie(String slug) {
        return jdbc.sql("SELECT * FROM evenement WHERE slug = ? AND etat = 'PUBLIE'").param(slug).query(this::lire).optional();
    }

    /** Enregistre la réponse, sauf si la fête en a déjà trop reçu (protection contre les robots). */
    boolean repondre(UUID evenement, Reponse r, int maximum) {
        return jdbc.sql("""
                INSERT INTO reponse (id, evenement_id, nom, present, personnes, message)
                SELECT ?, ?, ?, ?, ?, ? WHERE (SELECT count(*) FROM reponse WHERE evenement_id = ?) < ?""")
                .params(UUID.randomUUID(), evenement, r.nom(), r.present(), r.personnes(), r.message(), evenement, maximum).update() == 1;
    }

    List<Reponse> reponses(UUID evenement) {
        return jdbc.sql("SELECT * FROM reponse WHERE evenement_id = ? ORDER BY recue_le DESC").param(evenement)
                .query((rs, n) -> new Reponse(rs.getString("nom"), rs.getBoolean("present"), rs.getInt("personnes"), rs.getString("message"), instant(rs, "recue_le")))
                .list();
    }

    private Evenement lire(ResultSet rs, int n) throws SQLException {
        return new Evenement(rs.getObject("id", UUID.class), rs.getString("slug"), Etat.valueOf(rs.getString("etat")),
                json.readValue(rs.getString("fiche"), Fiche.class), instant(rs, "cree_le"));
    }

    private static Instant instant(ResultSet rs, String colonne) throws SQLException {
        return rs.getTimestamp(colonne).toInstant();
    }
}
