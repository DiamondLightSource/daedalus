import React, { useCallback, useState } from "react";
import { Menu, MenuItem } from "@mui/material";

export interface ItemMenuEntry {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

interface MenuState {
  x: number;
  y: number;
  items: ItemMenuEntry[];
}

export const openInNewTab = (url: string): void => {
  window.open(url, "_blank", "noopener,noreferrer");
};

/**
 * Hook that provides a context menu for navigation items 
 * (separate to the cs-web-lib context menu)
 * e.g.
 * const { open, menuElement } = useItemContextMenu();
 * <div onContextMenu={e => open(e, [{ id: "x", label: "X", onSelect }])} />
 * {menuElement}
 * @returns open and menuElement
 */
export function useNavContextMenu(): {
  open: (e: React.MouseEvent, items: ItemMenuEntry[]) => void;
  menuElement: JSX.Element;
} {
  const [menu, setMenu] = useState<MenuState | null>(null);

  const close = useCallback((): void => setMenu(null), []);

  const open = useCallback(
    (e: React.MouseEvent, items: ItemMenuEntry[]): void => {
      e.stopPropagation(); // Don't call ancestors
      if (e.shiftKey || items.length === 0) return;
      let x = e.clientX;
      let y = e.clientY;
      if (x === 0 && y === 0 && e.currentTarget instanceof Element) {
        const rect = e.currentTarget.getBoundingClientRect();
        x = rect.left;
        y = rect.bottom;
      }

      e.preventDefault();
      setMenu({ x, y, items });
    },
    []
  );

  const menuElement = (
    <Menu
      open={menu !== null}
      onClose={close}
      anchorReference="anchorPosition"
      anchorPosition={menu ? { top: menu.y, left: menu.x } : undefined}
      onContextMenu={(e: React.MouseEvent): void => {
        e.preventDefault();
        close();
      }}
    >
      {(menu?.items ?? []).map(item => (
        <MenuItem
          key={item.id}
          disabled={item.disabled}
          onClick={(): void => {
            item.onSelect();
            close();
          }}
        >
          {item.label}
        </MenuItem>
      ))}
    </Menu>
  );

  return { open, menuElement };
}
