import type { Context } from "hono";
import PipelineService from "../service/pipelineService.js";

class PipelineController {

  async getDocumentCount(c:Context) {

    const result = await PipelineService.getDocumentCount();
    return result;

  };

  async getUnsyncedRows(c:Context) {

    const result = await PipelineService.getUnsyncedRows();
    return result;

  };

  async getLastSeq(c:Context) {

    const result = await PipelineService.getLastSeq();
    return result;

  };

}

export default new PipelineController();