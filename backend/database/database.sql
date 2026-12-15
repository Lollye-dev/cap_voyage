CREATE TABLE destination (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name_fr VARCHAR(100) NOT NULL,
  country_code CHAR(2) NOT NULL,
  region ENUM('europe', 'afrique', 'asie', 'ameriques', 'oceanie') NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  CONSTRAINT pk_destination PRIMARY KEY (id),
  CONSTRAINT uq_destination_name UNIQUE (name_fr),
  CONSTRAINT chk_destination_country_code CHECK (country_code COLLATE utf8mb4_bin REGEXP '^[A-Z]{2}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE landscape (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  landscape_type ENUM('plage', 'montagne', 'foret', 'safari', 'ville', 'campagne') NOT NULL,
  CONSTRAINT pk_landscape PRIMARY KEY (id),
  CONSTRAINT uq_landscape_type UNIQUE (landscape_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE package (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  price_per_person DECIMAL(8, 2) NOT NULL,
  duration_days SMALLINT NOT NULL,
  flight_hours DECIMAL(3, 1) NOT NULL,
  season_start TINYINT NOT NULL,
  season_end TINYINT NOT NULL,
  climate ENUM('chaud', 'doux', 'frais') NOT NULL,
  atmosphere ENUM('nordique', 'mediterraneenne', 'tropicale') NOT NULL,
  food ENUM('locale', 'exotique', 'classique') NOT NULL,
  family_friendly BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  package_image VARCHAR(500) NOT NULL,
  included VARCHAR(1000) NULL,
  not_included VARCHAR(1000) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  destination_id INT UNSIGNED NOT NULL,
  CONSTRAINT pk_package PRIMARY KEY (id),
  CONSTRAINT chk_package_price CHECK (price_per_person > 0),
  CONSTRAINT chk_package_duration CHECK (duration_days > 0),
  CONSTRAINT chk_package_flight CHECK (flight_hours >= 0),
  CONSTRAINT chk_package_season_start CHECK (season_start BETWEEN 1 AND 12),
  CONSTRAINT chk_package_season_end CHECK (season_end BETWEEN 1 AND 12),
  CONSTRAINT fk_package_destination FOREIGN KEY (destination_id)
    REFERENCES destination (id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_package_published ON package (is_published);

CREATE TABLE package_landscape (
  package_id INT UNSIGNED NOT NULL,
  landscape_id INT UNSIGNED NOT NULL,
  CONSTRAINT pk_package_landscape PRIMARY KEY (package_id, landscape_id),
  CONSTRAINT fk_package_landscape_package FOREIGN KEY (package_id)
    REFERENCES package (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_package_landscape_landscape FOREIGN KEY (landscape_id)
    REFERENCES landscape (id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE step (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  day_number SMALLINT NOT NULL,
  step_title VARCHAR(200) NOT NULL,
  step_description TEXT NULL,
  package_id INT UNSIGNED NOT NULL,
  CONSTRAINT pk_step PRIMARY KEY (id),
  CONSTRAINT chk_step_day CHECK (day_number > 0),
  CONSTRAINT uq_step_package_day UNIQUE (package_id, day_number),
  CONSTRAINT fk_step_package FOREIGN KEY (package_id)
    REFERENCES package (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO landscape (landscape_type) VALUES
  ('plage'), ('montagne'), ('foret'), ('safari'), ('ville'), ('campagne');

INSERT INTO destination (name_fr, country_code, region, image_url) VALUES
  ('Norvège', 'NO', 'europe', 'https://images.unsplash.com/photo-1520769945061-0a448c463865'),
  ('Grèce', 'GR', 'europe', 'https://images.unsplash.com/photo-1533105079780-92b9be482077'),
  ('Tanzanie', 'TZ', 'afrique', 'https://images.unsplash.com/photo-1516426122078-c23e76319801');

INSERT INTO package
  (title, description, price_per_person, duration_days, flight_hours, season_start, season_end,
   climate, atmosphere, food, family_friendly, is_published, package_image, included, not_included,
   destination_id)
VALUES
  ('Fjords et aurores', 'Croisière dans les fjords et nuits sous les aurores boréales.',
   1890.00, 8, 2.5, 11, 3, 'frais', 'nordique', 'locale', FALSE, TRUE,
   'https://images.unsplash.com/photo-1531366936337-7c912a4589a7',
   'Vols A/R, hébergement, demi-pension', 'Assurance voyage', 1),
  ('Cyclades en douceur', 'Trois îles, des plages calmes et la cuisine grecque.',
   1290.00, 7, 3.5, 5, 9, 'chaud', 'mediterraneenne', 'locale', TRUE, TRUE,
   'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff',
   'Vols A/R, ferries, hôtels', 'Repas du soir', 2),
  ('Safari au Serengeti', 'Formule en cours de rédaction.',
   3450.00, 10, 9.5, 6, 10, 'chaud', 'tropicale', 'exotique', FALSE, FALSE,
   'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e',
   NULL, NULL, 3);

INSERT INTO package_landscape (package_id, landscape_id) VALUES
  (1, 2), (1, 3), (2, 1), (2, 5), (3, 4);

INSERT INTO step (package_id, day_number, step_title, step_description) VALUES
  (1, 1, 'Arrivée à Tromsø', 'Accueil et première chasse aux aurores.'),
  (1, 2, 'Fjords en bateau', NULL),
  (2, 1, 'Arrivée à Naxos', 'Installation face à la mer.'),
  (3, 1, 'Arrivée à Arusha', NULL);
