import { RichTreeView } from "@mui/x-tree-view/RichTreeView";
import { useContext, useEffect, useMemo, useState } from "react";
import { TreeViewBaseItem, TreeViewItemId } from "@mui/x-tree-view";
import { FileContext } from "@diamondlightsource/cs-web-lib";
import { BeamlineTreeStateContext } from "../../contexts/BeamlineTreeStateContext";
import { MenuContext } from "../../contexts/MenuContext";
import { FileIDs } from "../../store";
import { executeOpenPageActionWithFileGuid } from "../../utils/csWebLibActions";
import { getTopLevelChildIds, getParentIds, withCollapsedMenu } from "../utils";
import { TreeItem, TreeItemProps } from "@mui/x-tree-view/TreeItem";
import { createContext, forwardRef } from "react";
import { openInNewTab, useNavContextMenu } from "../../hooks/useNavContextMenu";
import { buildSynopticScreenPath } from "../../utils/screenUrlIdUtils";

const TreeItemMenuContext = createContext<
  (e: React.MouseEvent, itemId: string) => void
>(() => {});

const ScreenTreeItem = forwardRef<HTMLLIElement, TreeItemProps>(
  function ScreenTreeItem(props, ref) {
    const onItemContextMenu = useContext(TreeItemMenuContext);
    return (
      <TreeItem
        {...props}
        ref={ref}
        onContextMenu={e => onItemContextMenu(e, props.itemId)}
      />
    );
  }
);

export default function ScreenTreeView() {
  const { state } = useContext(BeamlineTreeStateContext);
  const { menuOpen } = useContext(MenuContext);
  const fileContext = useContext(FileContext);
  const { open, menuElement } = useNavContextMenu();
  const [expandedScreens, setExpandedScreens] = useState<TreeViewItemId[]>([]);

  const handleClick = (itemId: string) => {
    const selectedBeamlineId = state.currentBeamline;
    const beamlineState = state.beamlines[selectedBeamlineId];

    executeOpenPageActionWithFileGuid(
      beamlineState,
      itemId,
      selectedBeamlineId,
      fileContext
    );
  };

  const currentScreenTree: TreeViewBaseItem[] = useMemo(() => {
    const currentBeamline = state.beamlines[state.currentBeamline];
    return currentBeamline?.screenTree ?? [];
  }, [state.currentBeamline, state.beamlines]);

  const currentFileMetadata: FileIDs = useMemo(() => {
    const currentBeamline = state.beamlines[state.currentBeamline];
    return currentBeamline?.filePathIds ?? [];
  }, [state.currentBeamline, state.beamlines]);

  // When beamline is updated, trigger refresh of expanded screens
  // to expand the chosen screen
  useEffect(() => {
    const topLevelScreens = getTopLevelChildIds(currentScreenTree);
    const currentExpandedScreens = getParentIds(
      currentScreenTree,
      state.currentScreenId
    );
    setExpandedScreens([...topLevelScreens, ...currentExpandedScreens]);
  }, [state.beamlines, state.currentBeamline, currentScreenTree]);

  const handleContextMenu = (e: React.MouseEvent, itemId: string) => {
    const currentFileUrl = currentFileMetadata[itemId].urlId;
    const disabled = currentFileMetadata[itemId]?.exists === false;
    open(
      e,
      disabled
        ? []
        : [
            {
              id: "new-tab",
              label: "Open in new tab",
              onSelect: () =>
                openInNewTab(
                  encodeURI(
                    buildSynopticScreenPath(
                      state.currentBeamline,
                      currentFileUrl
                    )
                  )
                )
            },
            {
              id: "new-window",
              label: "Open in new window",
              onSelect: () =>
                window.open(
                  withCollapsedMenu(
                    encodeURI(
                      buildSynopticScreenPath(
                        state.currentBeamline,
                        currentFileUrl
                      )
                    )
                  ),
                  "_blank",
                  "noopener,noreferrer,popup"
                )
            }
          ]
    );
  };

  return (
    <>
      <TreeItemMenuContext.Provider value={handleContextMenu}>
        {menuOpen ? (
          <RichTreeView
            slots={{ item: ScreenTreeItem }}
            items={currentScreenTree}
            selectedItems={state.currentScreenId}
            expandedItems={expandedScreens}
            onExpandedItemsChange={(_event, itemIds) =>
              setExpandedScreens(itemIds)
            }
            onItemClick={(_event, itemId) => {
              if (!itemId || currentFileMetadata[itemId]?.exists === false) {
                return;
              }
              handleClick(itemId);
            }}
            expansionTrigger="iconContainer"
            isItemDisabled={item =>
              currentFileMetadata[item.id]?.exists === false
            }
          />
        ) : (
          <></>
        )}
        {menuElement}
      </TreeItemMenuContext.Provider>
    </>
  );
}
