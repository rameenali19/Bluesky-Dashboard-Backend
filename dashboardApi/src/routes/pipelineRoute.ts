import { Hono } from "hono";
import PipelineController from "../controller/pipelineController.js";

const pipelineRoutes = new Hono();

//Getting all document's count from mongodb
pipelineRoutes.get('pipeline/document-count', async (c) => {

  const result = PipelineController.getDocumentCount();
  return c.json(result);

});

//Getting all unsynced rows count from postgresql
pipelineRoutes.get('pipeline/unsynced-count', async (c) => {

  const result = PipelineController.getUnsyncedRows();
  return c.json(result);

});

//Getting last sequence value from postgresql
pipelineRoutes.get('pipeline/last-seq', async (c) => {

  const result = PipelineController.getLastSeq();
  return c.json(result);

});