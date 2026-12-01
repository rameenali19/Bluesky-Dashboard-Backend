import { Hono } from "hono";

const pipelineRoutes = new Hono();

//Getting all document's count from mongodb
pipelineRoutes.get('pipeline/document-count', async (c) => {

});

//Getting all unsynced rows count from postgresql
pipelineRoutes.get('pipeline/unsynced-count', async (c) => {

});

//Getting last sequence value from postgresql
pipelineRoutes.get('pipeline/last-seq', async (c) => {

});