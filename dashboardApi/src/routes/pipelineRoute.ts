import { Hono } from "hono";
import PipelineController from "../controller/pipelineController.js";

const pipelineRoute = new Hono();

//Getting all document's count from mongodb
pipelineRoute.get('/document-count', async (c) => {

  const result = await PipelineController.getDocumentCount();
  return c.json(result);

});

//Getting all unsynced rows count from postgresql
pipelineRoute.get('/unsynced-count', async (c) => {

  const result = await PipelineController.getUnsyncedRows();
  return c.json(result);

});

//Getting last sequence value from postgresql
pipelineRoute.get('/last-seq', async (c) => {

  const result = await PipelineController.getLastSeq();
  return c.json(result);

});

export default pipelineRoute