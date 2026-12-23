import type { AppContext } from "../types/appContext.js";
import type { Dependencies } from "../types/dependencies.js";

export default abstract class Job {
  abstract execute(appContext: AppContext, dependencies: Dependencies): Promise<void>;
}