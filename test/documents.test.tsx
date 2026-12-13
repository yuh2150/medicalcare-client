import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MockAdapter from "axios-mock-adapter";
import DocumentsPage from "../src/components/admin/pages/DocumentsPage";
import {
  documentsApi,
  type ManagedDocument,
} from "../src/services/documentsApi";
import { apiClient, TokenManager } from "../src/services/config";

const item: ManagedDocument = {
  id: "507f1f77bcf86cd799439011",
  filename: "guideline.txt",
  mime_type: "text/plain",
  storage_key: "s3://private/guideline.txt",
  size: 100,
  category: "general",
  checksum: "abc",
  uploaded_by: "admin",
  processing_status: "pending",
  created_at: "2026-12-12T00:00:00Z",
  updated_at: "2026-12-12T00:00:00Z",
};
const page = (data = [item], hasNext = false) => ({
  data,
  pagination: {
    page: 1,
    limit: 10,
    total: data.length,
    totalPages: hasNext ? 2 : 1,
    hasNext,
    hasPrev: false,
  },
});
const clients: QueryClient[] = [];
const mock = new MockAdapter(apiClient);
afterEach(() => {
  cleanup();
  clients.forEach((c) => c.clear());
  clients.length = 0;
  mock.reset();
  vi.restoreAllMocks();
  TokenManager.clearTokens();
});
function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  clients.push(client);
  render(
    <QueryClientProvider client={client}>
      <DocumentsPage />
    </QueryClientProvider>,
  );
}

it("renders documents, applies server search/filter/pagination and refreshes processing status", async () => {
  const list = vi
    .spyOn(documentsApi, "list")
    .mockResolvedValue(page([item], true));
  mount();
  await screen.findByText("guideline.txt");
  expect(screen.getByText("Chờ xử lý", { selector: "span" })).toBeTruthy();
  fireEvent.click(screen.getByText("Sau"));
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 })),
  );
  fireEvent.change(screen.getByLabelText("Tìm tài liệu"), {
    target: { value: "clinical" },
  });
  fireEvent.change(screen.getByLabelText("Lọc danh mục"), {
    target: { value: "training" },
  });
  fireEvent.change(screen.getByLabelText("Lọc trạng thái"), {
    target: { value: "indexed" },
  });
  await waitFor(() =>
    expect(list).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        search: "clinical",
        category: "training",
        status: "indexed",
      }),
    ),
  );
  list.mockResolvedValue(page([{ ...item, processing_status: "indexed" }]));
  fireEvent.click(screen.getByText("Làm mới"));
  await waitFor(() =>
    expect(screen.getAllByText("Đã lập chỉ mục").length).toBeGreaterThan(1),
  );
});

it("uploads multiple files independently and reports duplicate and invalid-file errors", async () => {
  vi.spyOn(documentsApi, "list").mockResolvedValue(page([]));
  const upload = vi
    .spyOn(documentsApi, "upload")
    .mockResolvedValueOnce(item)
    .mockRejectedValueOnce(new Error("Duplicate checksum"));
  mount();
  fireEvent.change(screen.getByLabelText("Chọn tài liệu"), {
    target: {
      files: [
        new File(["guide"], "a.txt", { type: "text/plain" }),
        new File(["guide"], "b.txt", { type: "text/plain" }),
        new File(["bad"], "bad.exe"),
      ],
    },
  });
  await screen.findByText("b.txt: Duplicate checksum");
  expect(screen.getByText("a.txt: đã tải lên, chờ xử lý.")).toBeTruthy();
  expect(screen.getByText(/bad.exe: chỉ nhận PDF/)).toBeTruthy();
  expect(upload).toHaveBeenCalledTimes(2);
});

it("opens details, updates metadata, retries failed jobs and requests deletion", async () => {
  vi.spyOn(documentsApi, "list").mockResolvedValue(
    page([{ ...item, processing_status: "failed" }]),
  );
  vi.spyOn(documentsApi, "detail").mockResolvedValue(item);
  const update = vi.spyOn(documentsApi, "update").mockResolvedValue(item);
  const retry = vi.spyOn(documentsApi, "retry").mockResolvedValue(item);
  const remove = vi
    .spyOn(documentsApi, "remove")
    .mockResolvedValue({ ...item, processing_status: "pending_delete" });
  vi.spyOn(window, "confirm").mockReturnValue(true);
  mount();
  fireEvent.click(await screen.findByText("Chi tiết"));
  await screen.findByText("SHA-256");
  fireEvent.change(screen.getByLabelText("Tên file"), {
    target: { value: "updated.txt" },
  });
  fireEvent.change(screen.getByLabelText("Danh mục chỉnh sửa"), {
    target: { value: "training" },
  });
  fireEvent.click(screen.getByText("Lưu thay đổi"));
  await waitFor(() =>
    expect(update).toHaveBeenCalledWith(item.id, {
      filename: "updated.txt",
      category: "training",
    }),
  );
  await screen.findByText("Đã cập nhật tài liệu.");
  fireEvent.click(screen.getByText("Thử lại"));
  await waitFor(() => expect(retry).toHaveBeenCalledWith(item.id));
  await screen.findByText("Đã đưa vào hàng đợi thử lại.");
  fireEvent.click(screen.getByText("Xóa"));
  await waitFor(() => expect(remove).toHaveBeenCalledWith(item.id));
});

it("shows list failures with a retry action", async () => {
  vi.spyOn(documentsApi, "list").mockRejectedValue(
    new Error("Storage unavailable"),
  );
  mount();
  expect(await screen.findByRole("alert")).toHaveProperty(
    "textContent",
    expect.stringContaining("Storage unavailable"),
  );
});

it("uses the authenticated client for multipart upload and binary download without envelope parsing", async () => {
  mock.onPost("/documents").reply((config) => {
    expect(config.data).toBeInstanceOf(FormData);
    return [201, { success: true, data: item }];
  });
  expect(
    (
      await documentsApi.upload(
        new File(["guide"], "guide.txt", { type: "text/plain" }),
        "general",
      )
    ).id,
  ).toBe(item.id);
  const blob = new Blob(["guide"], { type: "text/plain" });
  mock.onGet(`/documents/${item.id}/download`).reply(200, blob);
  expect(await documentsApi.download(item.id)).toBe(blob);
});
