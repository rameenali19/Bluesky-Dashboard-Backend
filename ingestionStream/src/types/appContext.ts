import PostgresConnection from "../config/postgresql.js";

export interface AppContext {
  postgresConnection: PostgresConnection;
}