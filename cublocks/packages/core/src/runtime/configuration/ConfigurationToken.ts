import { ConfigurationService } from "./ConfigurationService";
import type { CublocksConfiguration } from "./CublocksConfiguration";

export const CONFIGURATION_SERVICE_TOKEN: abstract new (
  defaults: CublocksConfiguration,
) => ConfigurationService<CublocksConfiguration> = ConfigurationService;
