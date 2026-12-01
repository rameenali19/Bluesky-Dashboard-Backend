import PiplineService from "../service/piplineService.js";

class PipelineController {

  async getDocumentCount() {

    const result = await PiplineService.getDocumentCount();
    return result;

  };

  async getUnsyncedRows() {

    const result = await PiplineService.getUnsyncedRows();
    return result;

  };

  async getLastSeq() {

    const result = await PiplineService.getLastSeq();
    return result;

  };

}

export default new PipelineController();