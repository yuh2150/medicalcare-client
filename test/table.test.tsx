import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AdminTable from "../src/components/admin/AdminTable";

afterEach(cleanup);
it("M07/L01 sends the current search and server sort through keyboard and pointer actions", () => {
  const onFilter = vi.fn(),
    onSearch = vi.fn();
  render(
    <AdminTable
      data={[{ id: "1", name: "Alice" }]}
      columns={[{ key: "name", title: "Name", sortable: true }]}
      onFilter={onFilter}
      onSearch={onSearch}
    />,
  );
  fireEvent.change(screen.getByPlaceholderText("Tìm kiếm..."), {
    target: { value: "Alice" },
  });
  const header = screen.getByRole("columnheader", { name: "Name" });
  fireEvent.keyDown(header, { key: "Enter" });
  expect(onFilter).toHaveBeenLastCalledWith({
    search: "Alice",
    sortBy: "name",
    sortOrder: "asc",
  });
  expect(header.getAttribute("aria-sort")).toBe("ascending");
  fireEvent.click(header);
  expect(onFilter).toHaveBeenLastCalledWith({
    search: "Alice",
    sortBy: "name",
    sortOrder: "desc",
  });
  expect(
    screen.getByRole<HTMLButtonElement>("button", {
      name: "Xuất trang hiện tại",
    }).disabled,
  ).toBe(true);
});
