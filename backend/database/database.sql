CREATE TABLE destinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_fr VARCHAR(100) NOT NULL,
  country_code CHAR(2) NOT NULL,
  region ENUM('europe', 'afrique', 'asie', 'ameriques', 'oceanie') NOT NULL,
  image_url VARCHAR(500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE formules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  destination_id INT NOT NULL,
  price_per_person DECIMAL(8,2) NOT NULL,
  duration_days INT NOT NULL,
  flight_hours DECIMAL(3,1),
  season_start TINYINT NOT NULL,
  season_end TINYINT NOT NULL,
  climate ENUM('chaud', 'doux', 'frais') NOT NULL,
  ambiance ENUM('nordique', 'mediterraneenne', 'tropicale') NOT NULL,
  cuisine ENUM('locale', 'exotique', 'classique') NOT NULL,
  family_friendly BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  image_url VARCHAR(500),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_formules_price CHECK (price_per_person > 0),
  CONSTRAINT chk_formules_duration CHECK (duration_days > 0),
  CONSTRAINT chk_formules_flight CHECK (flight_hours IS NULL OR flight_hours >= 0),
  CONSTRAINT chk_formules_season CHECK (season_start BETWEEN 1 AND 12 AND season_end BETWEEN 1 AND 12),
  CONSTRAINT fk_formules_destination FOREIGN KEY (destination_id)
    REFERENCES destinations(id) ON DELETE RESTRICT,
  INDEX idx_formules_published (is_published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE paysages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name_fr VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE formule_paysage (
  formule_id INT NOT NULL,
  paysage_id INT NOT NULL,
  PRIMARY KEY (formule_id, paysage_id),
  CONSTRAINT fk_fp_formule FOREIGN KEY (formule_id) REFERENCES formules(id) ON DELETE CASCADE,
  CONSTRAINT fk_fp_paysage FOREIGN KEY (paysage_id) REFERENCES paysages(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE etapes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  formule_id INT NOT NULL,
  day_number INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  CONSTRAINT chk_etapes_day CHECK (day_number > 0),
  CONSTRAINT fk_etapes_formule FOREIGN KEY (formule_id) REFERENCES formules(id) ON DELETE CASCADE,
  CONSTRAINT uq_etapes_day UNIQUE (formule_id, day_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO paysages (name_fr) VALUES
  ('plage'), ('montagne'), ('foret'), ('safari'), ('ville');

INSERT INTO destinations (name_fr, country_code, region) VALUES
  ('Norvège', 'NO', 'europe'),
  ('Grèce', 'GR', 'europe'),
  ('Tanzanie', 'TZ', 'afrique');

INSERT INTO formules
  (title, description, destination_id, price_per_person, duration_days, flight_hours,
   season_start, season_end, climate, ambiance, cuisine, family_friendly, is_published)
VALUES
  ('Fjords et aurores', 'Croisière dans les fjords et nuits sous les aurores boréales.',
   1, 1890.00, 8, 2.5, 11, 3, 'frais', 'nordique', 'locale', FALSE, TRUE),
  ('Cyclades en douceur', 'Trois îles, des plages calmes et la cuisine grecque.',
   2, 1290.00, 7, 3.5, 5, 9, 'chaud', 'mediterraneenne', 'locale', TRUE, TRUE),
  ('Safari au Serengeti', 'Brouillon en cours de rédaction.',
   3, 3450.00, 10, 9.5, 6, 10, 'chaud', 'tropicale', 'exotique', FALSE, FALSE);

INSERT INTO formule_paysage (formule_id, paysage_id) VALUES
  (1, 2), (1, 3), (2, 1), (2, 5), (3, 4);

INSERT INTO etapes (formule_id, day_number, title, description) VALUES
  (1, 1, 'Arrivée à Tromsø', 'Accueil et première chasse aux aurores.'),
  (1, 2, 'Fjords en bateau', NULL),
  (2, 1, 'Arrivée à Naxos', 'Installation face à la mer.'),
  (3, 1, 'Arrivée à Arusha', NULL);
