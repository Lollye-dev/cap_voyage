CREATE TABLE role (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  type enum('client', 'admin') NOT NULL DEFAULT 'client',
  UNIQUE (type)
);


CREATE TABLE `user` (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(255) NOT NULL UNIQUE,
  lastname VARCHAR(60) NOT NULL,
  firstname VARCHAR(60) NOT NULL,
  telephone VARCHAR(20) NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  gdpr_consent_date DATETIME NOT NULL,
  role_id CHAR(36) NOT NULL,
  CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES role(id) ON DELETE RESTRICT
);


CREATE TABLE destination (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name_fr VARCHAR(100) NOT NULL,
  region enum('europe', 'afrique', 'asie', 'ameriques', 'oceanie') NOT NULL DEFAULT 'europe'
);


CREATE TABLE landscape (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  landscape_type enum('plage', 'montagne', 'foret', 'safari', 'ville', 'campagne') NOT NULL UNIQUE
);


CREATE TABLE package (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,


  price_per_person DECIMAL(10,2) NOT NULL,
  CONSTRAINT chk_package_price CHECK (price_per_person > 0),


  duration_days INT NOT NULL,
  CONSTRAINT chk_package_duration CHECK (duration_days > 0),


  flight_hours DECIMAL(3,1) NOT NULL,
  CONSTRAINT chk_package_flight CHECK (flight_hours >= 0),


  season_start TINYINT NOT NULL CHECK (season_start BETWEEN 1 AND 12),
  season_end TINYINT NOT NULL CHECK (season_end BETWEEN 1 AND 12),
  climate enum('chaud', 'doux', 'frais') NOT NULL,
  atmosphere enum('nordique', 'mediterraneenne', 'tropicale') NOT NULL,
  food enum('locale', 'exotique', 'classique') NOT NULL,
  family_friendly BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  package_image VARCHAR(500) NOT NULL,
  included VARCHAR(1000),
  not_included VARCHAR(1000),
  destination_id CHAR(36) NOT NULL,
  CONSTRAINT fk_package_destination FOREIGN KEY (destination_id) REFERENCES destination(id) ON DELETE CASCADE
);


CREATE TABLE package_landscape (
    package_id CHAR(36) NOT NULL,
    landscape_id CHAR(36) NOT NULL,
    PRIMARY KEY (package_id, landscape_id),
    CONSTRAINT fk_package_landscape_package
        FOREIGN KEY (package_id)
        REFERENCES package(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_package_landscape_landscape
        FOREIGN KEY (landscape_id)
        REFERENCES landscape(id)
        ON DELETE CASCADE
);


CREATE TABLE request (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  booking_date DATETIME,
  departure_date DATE NOT NULL,
  return_date DATE NOT NULL,
  CONSTRAINT chk_request_return CHECK (return_date > departure_date),
  traveler_count INT NOT NULL,
  CONSTRAINT chk_request_traveler CHECK (traveler_count >= 1),
  booking_message TEXT,
  booking_status enum('en_attente', 'refusee', 'confirmee') NOT NULL DEFAULT 'en_attente',
  status_date DATETIME,
  agency_comment TEXT,
  user_id CHAR(36) NOT NULL,
  package_id CHAR(36) NOT NULL,
  CONSTRAINT fk_request_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE,
  CONSTRAINT fk_request_package FOREIGN KEY (package_id) REFERENCES package(id) ON DELETE RESTRICT
);


CREATE TABLE step (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  day_number INT NOT NULL,
  CONSTRAINT chk_step_day CHECK (day_number > 0),
  step_title VARCHAR(200) NOT NULL,
  step_description TEXT,
  package_id CHAR(36) NOT NULL,
  CONSTRAINT unique_package_day UNIQUE (package_id, day_number),
  CONSTRAINT fk_step_package FOREIGN KEY (package_id) REFERENCES package(id) ON DELETE CASCADE
);


CREATE TABLE questionnaire (
  id CHAR(36) PRIMARY KEY,
  CONSTRAINT fk_questionnaire_user FOREIGN KEY (id) REFERENCES `user`(id) ON DELETE CASCADE
);


CREATE TABLE question (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  question_label VARCHAR(255) NOT NULL,
  question_type enum('filtre', 'preference') NOT NULL,
  question_criterion VARCHAR(50) NOT NULL,
  question_points INT NOT NULL DEFAULT 0,
  CONSTRAINT chk_question_point CHECK (question_points BETWEEN 0 AND 3),
  question_order INT NOT NULL,
  CONSTRAINT chk_question_order CHECK (question_order BETWEEN 1 AND 12),
  questionnaire_id CHAR(36) NOT NULL,
  CONSTRAINT unique_question_order UNIQUE (questionnaire_id, question_order),
  CONSTRAINT fk_question_questionnaire FOREIGN KEY (questionnaire_id) REFERENCES questionnaire(id) ON DELETE CASCADE
);


CREATE TABLE question_option (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  option_label VARCHAR(100) NOT NULL,
  option_value VARCHAR(50) NOT NULL,
  option_image VARCHAR(500) NOT NULL,
  question_id CHAR(36) NOT NULL,
  CONSTRAINT fk_option_question FOREIGN KEY (question_id) REFERENCES question(id) ON DELETE CASCADE
);


CREATE TABLE favourite (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  package_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  CONSTRAINT fk_favourite_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE,
  CONSTRAINT fk_favourite_package FOREIGN KEY (package_id) REFERENCES package(id) ON DELETE CASCADE,
  CONSTRAINT unique_user_package UNIQUE (user_id, package_id)
);

