import { CsWebLibConfig, httpRequest } from "@diamondlightsource/cs-web-lib";

export type ExternalLinks = {
  url: string;
  label: string;
};

export type BeamlinesConfig = {
  [beamline: string]: {
    pvwsHost: string | undefined;
    host: string;
    mjpgEndpoint: string | undefined;
    entryPoint: string;
    externalLinks: ExternalLinks[] | undefined;
  };
};

export type DaedalusConfig = CsWebLibConfig & {
  beamlines?: BeamlinesConfig;
  siteLogo?: string;
};

let config: DaedalusConfig | null = null;

export const loadConfig = async (): Promise<DaedalusConfig> => {
  if (config) {
    return config;
  }

  try {
    const response = await httpRequest("/config/config.json");
    config = await response.json();
  } catch (error) {
    console.warn("Configuration not found falling back to defaults", error);
    config = {
      PVWS_SOCKET: undefined,
      PVWS_SSL: undefined,
      THROTTLE_PERIOD: undefined,
      storeMode: undefined,
      defaultMjpgEndpoint: undefined,
      csWebLibFeatureFlags: {
        enableDynamicScripts: false
      },
      beamlines: {},
      siteLogo: ""
    };
  }

  return config as DaedalusConfig;
};

export const resetConfig = () => {
  // This is to aid testing.
  config = null;
};
