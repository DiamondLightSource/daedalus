import { IconButton, Paper as MuiPaper, styled } from "@mui/material";
import { APP_BAR_HEIGHT } from "../../utils/helper";
import {
  ColorUtils,
  DataBrowser,
  Display,
  newAxis,
  newPlt,
  newRelativePosition,
  newTrace
} from "@diamondlightsource/cs-web-lib";
import SsidChartIcon from "@mui/icons-material/SsidChart";
import { useContext, useMemo } from "react";
import { MenuContext } from "../../contexts/MenuContext";
import { useSearchParams } from "react-router";

const Paper = styled(MuiPaper)({
  height: `calc(100dvh - ${APP_BAR_HEIGHT}px - 10px)`,
  position: "absolute",
  inset: 5,
  overflow: "hidden"
});

export default function DataBrowserPlot() {
  const { setTracesPanelOpen } = useContext(MenuContext);
  const [searchParams] = useSearchParams();
  // For now single PV, use multiple later when developed
  const pvNames = searchParams.get("pvs") ?? "SR-DI-DCCT-01:SIGNAL";

  // Create plt instance
  // TO DO - allow user input to influence these properties
  const pltConfig = useMemo(
    () =>
      newPlt({
        pvlist: [
          newTrace({
            name: pvNames,
            yPv: pvNames,
            lineWidth: 2,
            pointSize: 2,
            archive: {
              name: "Primary Archiver Appliance",
              url: "https://archappl.diamond.ac.uk/retrieval"
            },
            traceType: 2,
            color: ColorUtils.RED
          })
        ],
        axes: [
          newAxis({
            fromOpi: false,
            minimum: -1,
            maximum: 305,
            title: pvNames,
            autoscale: false
          })
        ],
        start: "-1 hours",
        end: "now",
        updatePeriod: 1
      }),
    [pvNames]
  );

  const openTracesPanel = () => {
    setTracesPanelOpen?.(true);
  };

  return (
    <Paper>
      <Display position={newRelativePosition(0, 0, "100%", "100%")}>
        <DataBrowser
          pvMetadataList={[{ pvName: { name: pvNames, protocol: "ca" } }]}
          position={newRelativePosition(0, 0, "100%", "100%")}
          plt={pltConfig}
        />
      </Display>
      <IconButton
        color="inherit"
        onClick={openTracesPanel}
        sx={{ position: "absolute", right: "1%", top: "95%" }}
      >
        <SsidChartIcon />
      </IconButton>
    </Paper>
  );
}
