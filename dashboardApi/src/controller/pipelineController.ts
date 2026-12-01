import PiplineService from "../service/piplineService.js";

class PipelineController {

  async getDocumentCount() {

    const result = PiplineService.getDocumentCount();
    return result;

  };

  async getUnsyncedRows() {

    const result = PiplineService.getUnsyncedRows();
    return result;

  };

  async getLastSeq() {

    const result = PiplineService.getLastSeq();
    return result;

  };

}

export default new PipelineController();