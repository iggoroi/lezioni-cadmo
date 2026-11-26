import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1732300000000 implements MigrationInterface {
  name = "Init1732300000000";
  transaction = false;

  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE editore (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome varchar(160) NOT NULL,
        sigla varchar(16) NOT NULL,
        indirizzo_via text NOT NULL,
        indirizzo_citta text NOT NULL,
        indirizzo_cap text NOT NULL,
        creato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        aggiornato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT ux_editore_nome UNIQUE (nome),
        CONSTRAINT ux_editore_sigla UNIQUE (sigla)
      )
    `);
    await q.query(`
      CREATE TABLE autore (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome text NOT NULL,
        creato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
      )
    `);
    await q.query(`
      CREATE TABLE profilo_autore (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        autore_id int NOT NULL UNIQUE,
        biografia text NOT NULL,
        anno_nascita int,
        CONSTRAINT fk_profilo_autore FOREIGN KEY (autore_id) REFERENCES autore(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE categoria (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome text NOT NULL,
        genitore_id int,
        livello int NOT NULL DEFAULT 0,
        CONSTRAINT fk_categoria_genitore FOREIGN KEY (genitore_id) REFERENCES categoria(id)
      )
    `);
    await q.query(`
      CREATE TABLE categoria_closure (
        id_ancestor int NOT NULL,
        id_descendant int NOT NULL,
        level int NOT NULL DEFAULT 0,
        PRIMARY KEY (id_ancestor, id_descendant),
        CONSTRAINT fk_closure_ancestor FOREIGN KEY (id_ancestor) REFERENCES categoria(id) ON DELETE CASCADE,
        CONSTRAINT fk_closure_descendant FOREIGN KEY (id_descendant) REFERENCES categoria(id) ON DELETE CASCADE
      )
    `);
    await q.query(
      `CREATE INDEX ix_categoria_closure_descendant ON categoria_closure (id_descendant)`,
    );
    await q.query(`
      CREATE TABLE argomento (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome varchar(80) NOT NULL UNIQUE
      )
    `);
    await q.query(`
      CREATE TABLE libro (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        titolo varchar(300) NOT NULL,
        isbn varchar(32) NOT NULL,
        anno int NOT NULL,
        prezzo decimal(8,2) NOT NULL,
        scheda json NOT NULL DEFAULT (JSON_OBJECT()),
        diario text NOT NULL DEFAULT (''),
        nota_archivio text,
        version int NOT NULL DEFAULT 1,
        editore_id int NOT NULL,
        categoria_id int NOT NULL,
        archiviato_il datetime(3),
        creato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        aggiornato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT ux_libro_isbn UNIQUE (isbn),
        CONSTRAINT ck_libro_anno CHECK (anno >= 1450 AND anno <= 2100),
        CONSTRAINT fk_libro_editore FOREIGN KEY (editore_id) REFERENCES editore(id),
        CONSTRAINT fk_libro_categoria FOREIGN KEY (categoria_id) REFERENCES categoria(id)
      )
    `);
    await q.query(`CREATE INDEX ix_libro_titolo ON libro (titolo)`);
    await q.query(`
      CREATE TABLE libro_autore (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        libro_id int NOT NULL,
        autore_id int NOT NULL,
        ruolo enum('scritto', 'curato', 'tradotto') NOT NULL,
        UNIQUE (libro_id, autore_id),
        CONSTRAINT fk_libro_autore_libro FOREIGN KEY (libro_id) REFERENCES libro(id) ON DELETE CASCADE,
        CONSTRAINT fk_libro_autore_autore FOREIGN KEY (autore_id) REFERENCES autore(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE libro_argomento (
        libro_id int NOT NULL,
        argomento_id int NOT NULL,
        PRIMARY KEY (libro_id, argomento_id),
        CONSTRAINT fk_libro_argomento_libro FOREIGN KEY (libro_id) REFERENCES libro(id) ON DELETE CASCADE,
        CONSTRAINT fk_libro_argomento_argomento FOREIGN KEY (argomento_id) REFERENCES argomento(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE copia (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        inventario varchar(40) NOT NULL UNIQUE COMMENT 'Codice a barre della copia, non l''ISBN',
        scaffale text NOT NULL,
        libro_id int NOT NULL,
        CONSTRAINT fk_copia_libro FOREIGN KEY (libro_id) REFERENCES libro(id)
      )
    `);
    await q.query(`
      CREATE TABLE cliente (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome text NOT NULL,
        email varchar(160) NOT NULL UNIQUE,
        creato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
      )
    `);
    await q.query(`
      CREATE TABLE tessera (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        cliente_id int NOT NULL UNIQUE,
        codice varchar(40) NOT NULL UNIQUE,
        attiva boolean NOT NULL DEFAULT true,
        emessa_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT fk_tessera_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE prestito_protocollo (
        id int NOT NULL PRIMARY KEY,
        ultimo int NOT NULL
      )
    `);
    await q.query(`INSERT INTO prestito_protocollo (id, ultimo) VALUES (1, 0)`);
    await q.query(`
      CREATE TABLE prestito (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        protocollo int NOT NULL UNIQUE DEFAULT 0,
        copia_id int NOT NULL,
        cliente_id int NOT NULL,
        iniziato_il datetime(3) NOT NULL,
        scadenza_il datetime(3) NOT NULL,
        rientrato_il datetime(3),
        note text NOT NULL DEFAULT (''),
        CONSTRAINT fk_prestito_copia FOREIGN KEY (copia_id) REFERENCES copia(id),
        CONSTRAINT fk_prestito_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id)
      )
    `);
    await q.query(`
      CREATE TRIGGER ex_prestito_periodo
      BEFORE INSERT ON prestito
      FOR EACH ROW
      BEGIN
        IF NEW.protocollo IS NULL OR NEW.protocollo = 0 THEN
          UPDATE prestito_protocollo SET ultimo = ultimo + 1 WHERE id = 1;
          SET NEW.protocollo = (SELECT ultimo FROM prestito_protocollo WHERE id = 1);
        END IF;
        IF EXISTS (
          SELECT 1 FROM prestito p
          WHERE p.copia_id = NEW.copia_id
            AND p.iniziato_il < IFNULL(NEW.rientrato_il, '9999-12-31 23:59:59.999')
            AND IFNULL(p.rientrato_il, '9999-12-31 23:59:59.999') > NEW.iniziato_il
        ) THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ex_prestito_periodo';
        END IF;
      END
    `);
    await q.query(`
      CREATE TRIGGER ex_prestito_periodo_upd
      BEFORE UPDATE ON prestito
      FOR EACH ROW
      BEGIN
        IF EXISTS (
          SELECT 1 FROM prestito p
          WHERE p.copia_id = NEW.copia_id
            AND p.id <> NEW.id
            AND p.iniziato_il < IFNULL(NEW.rientrato_il, '9999-12-31 23:59:59.999')
            AND IFNULL(p.rientrato_il, '9999-12-31 23:59:59.999') > NEW.iniziato_il
        ) THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ex_prestito_periodo';
        END IF;
      END
    `);
    await q.query(`
      CREATE TABLE movimento (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        tipo varchar(16) NOT NULL,
        importo decimal(10,2) NOT NULL,
        descrizione text NOT NULL DEFAULT (''),
        creato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        copia_id int,
        editore_id int,
        CONSTRAINT fk_movimento_copia FOREIGN KEY (copia_id) REFERENCES copia(id) ON DELETE SET NULL,
        CONSTRAINT fk_movimento_editore FOREIGN KEY (editore_id) REFERENCES editore(id) ON DELETE SET NULL
      )
    `);
    await q.query(`
      CREATE TABLE traccia (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        entita text NOT NULL,
        entita_id text NOT NULL,
        azione text NOT NULL,
        dettaglio json NOT NULL DEFAULT (JSON_OBJECT()),
        quando datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
      )
    `);
    await q.query(`
      CREATE TABLE corso_studente (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome text NOT NULL,
        token varchar(80) NOT NULL UNIQUE,
        creato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
      )
    `);
    await q.query(`
      CREATE TABLE corso_progresso (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        studente_id int NOT NULL,
        lezione_id varchar(80) NOT NULL,
        stato varchar(16) NOT NULL,
        aggiornato_il datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT ux_corso_progresso UNIQUE (studente_id, lezione_id),
        CONSTRAINT fk_progresso_studente FOREIGN KEY (studente_id) REFERENCES corso_studente(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE corso_consegna (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        studente_id int NOT NULL,
        esercizio_id text NOT NULL,
        esito text NOT NULL,
        output text NOT NULL,
        tentativo int NOT NULL,
        quando datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT fk_consegna_studente FOREIGN KEY (studente_id) REFERENCES corso_studente(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE corso_ripasso (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        studente_id int NOT NULL,
        giorno int NOT NULL,
        risposte json NOT NULL,
        punteggio int NOT NULL,
        su int NOT NULL,
        quando datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        CONSTRAINT ux_corso_ripasso UNIQUE (studente_id, giorno),
        CONSTRAINT fk_ripasso_studente FOREIGN KEY (studente_id) REFERENCES corso_studente(id) ON DELETE CASCADE
      )
    `);
    await q.query(`
      CREATE TABLE corso_aula (
        id int NOT NULL AUTO_INCREMENT PRIMARY KEY,
        nome_studente text NOT NULL,
        lezione_id text NOT NULL,
        esercizio_id text,
        esito text NOT NULL,
        output text NOT NULL DEFAULT (''),
        quando datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
      )
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`SET FOREIGN_KEY_CHECKS = 0`);
    await q.query(`
      DROP TABLE IF EXISTS
        corso_aula, corso_ripasso, corso_consegna, corso_progresso, corso_studente,
        traccia, movimento, prestito, prestito_protocollo, tessera, cliente, copia,
        libro_argomento, libro_autore, libro, argomento, categoria_closure, categoria,
        profilo_autore, autore, editore
    `);
    await q.query(`SET FOREIGN_KEY_CHECKS = 1`);
  }
}
