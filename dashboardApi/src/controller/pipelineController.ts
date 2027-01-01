import type { Context } from "hono";
import type { AppContext } from "../types/appContext.js";
import PipelineService from "../service/pipelineService.js";

const pipelineService = new PipelineService();

export default class PipelineController {

  async getDocumentCount(c: Context, appContext: AppContext) {

    const result = await pipelineService.getDocumentCount(appContext);
    return result;

  };

  async getUnsyncedRows(c: Context, appContext: AppContext) {

    const result = await pipelineService.getUnsyncedRows(appContext);
    return result;

  };

  async getLastSeq(c: Context, appContext: AppContext) {

    const result = await pipelineService.getLastSeq(appContext);
    return result;

  };

  
  async getPostgresRowsCount(c: Context, appContext: AppContext) {

    const result = await pipelineService.getPostgresRowsCount(appContext);
    return result;

  };

}