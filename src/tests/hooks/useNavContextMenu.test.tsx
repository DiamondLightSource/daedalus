import { describe, beforeEach, afterEach, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  useNavContextMenu,
  openInNewTab,
  ItemMenuEntry
} from "../../hooks/useNavContextMenu";

function TestComponent({
  items,
  onParentContextMenu
}: {
  items: ItemMenuEntry[];
  onParentContextMenu?: () => void;
}) {
  const { open, menuElement } = useNavContextMenu();

  return (
    <div onContextMenu={onParentContextMenu}>
      <button data-testid="target" onContextMenu={e => open(e, items)}>
        target
      </button>
      {menuElement}
    </div>
  );
}

function makeItems(overrides: Partial<ItemMenuEntry>[] = []): ItemMenuEntry[] {
  const base: ItemMenuEntry[] = [
    { id: "a", label: "Item A", onSelect: vi.fn() },
    { id: "b", label: "Item B", onSelect: vi.fn() }
  ];
  return base.map((item, i) => ({ ...item, ...(overrides[i] ?? {}) }));
}

describe("openInNewTab()", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens the url in a new tab without opener or referrer", () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    openInNewTab("https://example.com");

    expect(openSpy).toHaveBeenCalledWith(
      "https://example.com",
      "_blank",
      "noopener,noreferrer"
    );
  });
});

describe("useNavContextMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens the menu with the given items on context menu", () => {
    render(<TestComponent items={makeItems()} />);

    fireEvent.contextMenu(screen.getByTestId("target"), {
      clientX: 50,
      clientY: 60
    });

    expect(screen.getByRole("menu")).not.toBeNull();
    expect(screen.getByText("Item A")).not.toBeNull();
    expect(screen.getByText("Item B")).not.toBeNull();
  });

  it("does not open the menu when shift is held, and leaves the native menu alone", () => {
    const onParentContextMenu = vi.fn();
    render(
      <TestComponent
        items={makeItems()}
        onParentContextMenu={onParentContextMenu}
      />
    );

    const notPrevented = fireEvent.contextMenu(screen.getByTestId("target"), {
      clientX: 50,
      clientY: 60,
      shiftKey: true
    });

    expect(screen.queryByRole("menu")).toBeNull();
    // default not prevented so the browser menu can show
    expect(notPrevented).toBe(true);
    // propagation is still stopped
    expect(onParentContextMenu).not.toHaveBeenCalled();
  });

  it("does not open the menu when there are no items", () => {
    render(<TestComponent items={[]} />);

    const notPrevented = fireEvent.contextMenu(screen.getByTestId("target"), {
      clientX: 50,
      clientY: 60
    });

    expect(screen.queryByRole("menu")).toBeNull();
    expect(notPrevented).toBe(true);
  });

  it("positions the menu at the mouse coordinates", async () => {
    render(<TestComponent items={makeItems()} />);

    fireEvent.contextMenu(screen.getByTestId("target"), {
      clientX: 50,
      clientY: 60
    });

    const paper = screen.getByRole("menu").closest(".MuiPaper-root");

    await waitFor(() => {
      expect((paper as HTMLElement).style.top).toBe("60px");
      expect((paper as HTMLElement).style.left).toBe("50px");
    });
  });

  it("falls back to the element's bottom-left when coordinates are 0,0 (keyboard)", async () => {
    render(<TestComponent items={makeItems()} />);

    const target = screen.getByTestId("target");
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
      left: 100,
      bottom: 200,
      top: 180,
      right: 160,
      width: 60,
      height: 20,
      x: 100,
      y: 180,
      toJSON: () => ({})
    } as DOMRect);

    fireEvent.contextMenu(target, { clientX: 0, clientY: 0 });

    const paper = screen.getByRole("menu").closest(".MuiPaper-root");

    await waitFor(() => {
      expect((paper as HTMLElement).style.top).toBe("200px");
      expect((paper as HTMLElement).style.left).toBe("100px");
    });
  });

  it("calls onSelect and closes the menu when an item is clicked", async () => {
    const items = makeItems();
    render(<TestComponent items={items} />);

    fireEvent.contextMenu(screen.getByTestId("target"), {
      clientX: 50,
      clientY: 60
    });

    fireEvent.click(screen.getByText("Item B"));

    expect(items[1].onSelect).toHaveBeenCalledTimes(1);
    expect(items[0].onSelect).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });

  it("renders disabled items as disabled", () => {
    render(<TestComponent items={makeItems([{ disabled: true }])} />);

    fireEvent.contextMenu(screen.getByTestId("target"), {
      clientX: 50,
      clientY: 60
    });

    expect(screen.getByText("Item A").getAttribute("aria-disabled")).toBe(
      "true"
    );
    expect(screen.getByText("Item B").getAttribute("aria-disabled")).toBeNull();
  });
});
