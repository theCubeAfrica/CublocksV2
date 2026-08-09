import { ConfigurationService } from "./ConfigurationService";
import type { ConfigurationStore } from "./ConfigurationStore";
import type { CublocksConfiguration } from "./CublocksConfiguration";

export class CublocksConfigurationService extends ConfigurationService<CublocksConfiguration> {
  public constructor(
    defaults: Partial<CublocksConfiguration> = {},
    store?: ConfigurationStore<CublocksConfiguration>,
  ) {
    super(defaults, store);
  }
}
