import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import AdminTable from "../src/components/admin/AdminTable";
import { useState } from "react";

afterEach(cleanup);
it("preserves page selection and indeterminate state with off-page selected rows", () => {
  const onChange = vi.fn();
  function Fixture() {
    const [keys, setKeys] = useState(["off-page", "a"]);
    return <AdminTable data={[{ id: "a", name: "Alice" }, { id: "b", name: "Bob" }]}
      columns={[{ key: "name", title: "Name" }]} selection={{ selectedKeys: keys,
        getRowKey: (row) => row.id, onChange: (next) => { onChange(next); setKeys(next); } }} />;
  }
  render(<Fixture />);
  let boxes = screen.getAllByRole<HTMLInputElement>("checkbox");
  expect(boxes[0].indeterminate).toBe(true);
  expect(boxes[1].checked).toBe(true);
  expect(boxes[2].checked).toBe(false);
  fireEvent.click(boxes[2]);
  expect(onChange).toHaveBeenLastCalledWith(["off-page", "a", "b"]);
  boxes = screen.getAllByRole<HTMLInputElement>("checkbox");
  expect(boxes[0].checked).toBe(true);
  expect(boxes[0].indeterminate).toBe(false);
  fireEvent.click(boxes[0]);
  expect(onChange).toHaveBeenLastCalledWith([]);
});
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
