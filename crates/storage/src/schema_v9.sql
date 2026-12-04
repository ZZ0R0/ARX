ALTER TABLE graph_entities ADD COLUMN service_observation_id INTEGER REFERENCES service_observations(id);
ALTER TABLE graph_entities ADD COLUMN metadata_kind TEXT CHECK(metadata_kind IS NULL OR (metadata_kind IN ('http','certificate','dns-soa','ssh-fingerprint') AND service_observation_id IS NOT NULL AND kind='other'));
CREATE INDEX graph_entities_endpoint ON graph_entities(workspace_id,host_id,service_observation_id);
CREATE TRIGGER graph_entity_scope_insert BEFORE INSERT ON graph_entities
WHEN NEW.service_observation_id IS NOT NULL AND NOT EXISTS (
 SELECT 1 FROM service_observations s WHERE s.id=NEW.service_observation_id AND s.workspace_id=NEW.workspace_id AND s.host_id=NEW.host_id
)
BEGIN SELECT RAISE(ABORT,'Fact endpoint must belong to its machine and mission'); END;
CREATE TRIGGER graph_entity_scope_update BEFORE UPDATE OF service_observation_id,host_id,workspace_id,metadata_kind ON graph_entities
WHEN NEW.metadata_kind IS NOT OLD.metadata_kind OR NEW.service_observation_id IS NOT OLD.service_observation_id OR NEW.host_id IS NOT OLD.host_id OR NEW.workspace_id IS NOT OLD.workspace_id
BEGIN SELECT RAISE(ABORT,'Fact scope is immutable'); END;
