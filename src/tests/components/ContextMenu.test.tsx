import { describe, beforeEach, afterEach, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ContextMenu from "../../components/Synoptic/ContextMenu";

function renderContextMenu() {
  return render(
    <ContextMenu>
      <span data-testid="child">child content</span>
    </ContextMenu>
  );
}

describe("<ContextMenu />", () => {
  it("opens the menu with both items on context menu", () => {
    renderContextMenu();

    fireEvent.contextMenu(screen.getByTestId("child"), {
      clientX: 50,
      clientY: 60
    });

    expect(screen.getByRole("menu")).not.toBeNull();
    expect(screen.getByText("Open Display in New Tab")).not.toBeNull();
    expect(screen.getByText("Open PV in Data Browser")).not.toBeNull();
  });

  it("positions the menu offset from the mouse (x + 2, y - 6)", async () => {
    renderContextMenu();

    fireEvent.contextMenu(screen.getByTestId("child"), {
      clientX: 50,
      clientY: 60
    });

    const paper = screen.getByRole("menu").closest(".MuiPaper-root");

    await waitFor(() => {
      expect((paper as HTMLElement).style.left).toBe("52px");
      expect((paper as HTMLElement).style.top).toBe("54px");
    });
  });

  it.each(["Open Display in New Tab", "Open PV in Data Browser"])(
    "closes the menu when '%s' is clicked",
    async label => {
      renderContextMenu();

      fireEvent.contextMenu(screen.getByTestId("child"), {
        clientX: 50,
        clientY: 60
      });

      fireEvent.click(screen.getByText(label));

      await waitFor(() => {
        expect(screen.queryByRole("menu")).toBeNull();
      });
    }
  );
});
