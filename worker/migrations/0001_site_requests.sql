CREATE TABLE site_requests (
  day TEXT NOT NULL,
  site TEXT NOT NULL,
  found INTEGER NOT NULL,
  requests INTEGER NOT NULL,
  PRIMARY KEY (day, site, found)
) WITHOUT ROWID;
