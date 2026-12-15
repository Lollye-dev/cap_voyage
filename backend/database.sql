CREATE TABLE item (
  id int(11) UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
  title varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

INSERT INTO item (title) VALUES ('Stuff'), ('Doodads');

CREATE TABLE user (
  id int(11) UNSIGNED PRIMARY KEY NOT NULL AUTO_INCREMENT,
  lastname varchar(60) NOT NULL,
  firstname varchar(60) NOT NULL,
  email varchar(255) NOT NULL UNIQUE,
  telephone varchar(20) NULL,
  password_hash varchar(255) NOT NULL,
  created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  gdpr_consent_date datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

INSERT INTO user (lastname, firstname, email, telephone, password_hash, gdpr_consent_date) VALUES
('Doe', 'John', 'john.doe@example.com', '1234567890', 'hashed_password', '2023-01-01 00:00:00');