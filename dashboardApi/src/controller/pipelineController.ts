import PipelineService from "../service/pipelineService.js";

class PipelineController {

  async getDocumentCount() {

    const result = await PipelineService.getDocumentCount();
    return result;

  };

  async getUnsyncedRows() {

    const result = await PipelineService.getUnsyncedRows();
    return result;

  };

  async getLastSeq() {

    const result = await PipelineService.getLastSeq();
    return result;

  };

}

export default new PipelineController();