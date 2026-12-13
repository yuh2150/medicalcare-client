"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  documentsApi,
  documentStatus,
  type ManagedDocument,
} from "@/services/documentsApi";
import { errorMessage } from "@/services/config";

const labels: Record<ManagedDocument["processing_status"], string> = {
  uploading: "Đang tải lên",
  upload_failed: "Lỗi tải lên",
  pending: "Chờ xử lý",
  processing: "Đang xử lý",
  indexed: "Đã lập chỉ mục",
  failed: "Lỗi xử lý",
  pending_delete: "Chờ xóa",
  deleting: "Đang xóa",
  delete_failed: "Lỗi đồng bộ xóa",
  deleted: "Đã xóa",
};
const fieldClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
const buttonClass =
  "rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-50";
export default function DocumentsPage() {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [uploadCategory, setUploadCategory] = useState("general");
  const [messages, setMessages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const [filename, setFilename] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const query = useQuery({
    queryKey: ["documents", page, search, category, status],
    queryFn: () =>
      documentsApi.list({
        page,
        limit: 10,
        search: search || undefined,
        category: category || undefined,
        status: status || undefined,
      }),
    refetchInterval: 5000,
  });
  const detail = useQuery({
    queryKey: ["document-detail", selectedId],
    queryFn: () => documentsApi.detail(selectedId!),
    enabled: !!selectedId,
    refetchInterval: 5000,
  });
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["documents"] }),
      client.invalidateQueries({ queryKey: ["document-detail"] }),
    ]);
  };
  const action = async (operation: () => Promise<unknown>, success: string) => {
    setBusy(true);
    try {
      await operation();
      setMessages([success]);
      await refresh();
    } catch (error) {
      setMessages([errorMessage(error)]);
    } finally {
      setBusy(false);
    }
  };
  const upload = async (files: File[]) => {
    setBusy(true);
    const results: string[] = [];
    // Bounded sequential requests keep memory usage stable and report each result independently.
    for (const file of files) {
      if (
        !/\.(pdf|docx|txt)$/i.test(file.name) ||
        !file.size ||
        file.size > 20 * 1024 * 1024
      ) {
        results.push(
          `${file.name}: chỉ nhận PDF, DOCX, TXT từ 1 byte đến 20 MB.`,
        );
        continue;
      }
      try {
        await documentsApi.upload(file, uploadCategory.trim() || "general");
        results.push(`${file.name}: đã tải lên, chờ xử lý.`);
      } catch (error) {
        results.push(`${file.name}: ${errorMessage(error)}`);
      }
      setMessages([...results]);
    }
    setMessages(results);
    setBusy(false);
    setPage(1);
    await refresh();
  };
  const download = async (doc: ManagedDocument) => {
    const blob = await documentsApi.download(doc.id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = doc.filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const open = (doc: ManagedDocument) => {
    setSelectedId(doc.id);
    setFilename(doc.filename);
    setEditCategory(doc.category);
  };
  const docs = query.data?.data ?? [];
  const paging = query.data?.pagination;
  const doc = detail.data;
  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Quản lý tài liệu</h1>
        <p className="mt-1 text-sm text-gray-600">
          Tải tài liệu lên và theo dõi trạng thái xử lý. Tài liệu cần được kiểm
          duyệt trước khi dùng làm tri thức trả lời.
        </p>
      </header>
      <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-3">
        <h2 className="font-semibold">Tải nhiều tài liệu</h2>
        <p className="text-sm text-gray-500">
          PDF, DOCX, TXT • Tối đa 20 MB mỗi file • Tự động kiểm tra nội dung
          trùng lặp
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm">
            Danh mục tải lên
            <input
              aria-label="Danh mục tải lên"
              className={`${fieldClass} block mt-1`}
              maxLength={80}
              value={uploadCategory}
              disabled={busy}
              onChange={(e) => setUploadCategory(e.target.value)}
            />
          </label>
          <label className="text-sm">
            Chọn tài liệu
            <input
              aria-label="Chọn tài liệu"
              className={`${fieldClass} block mt-1`}
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              disabled={busy}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                void upload(files);
              }}
            />
          </label>
        </div>
        {busy && (
          <p role="status" className="text-sm text-indigo-600">
            Đang thực hiện…
          </p>
        )}
      </div>
      {!!messages.length && (
        <ul
          aria-live="polite"
          className="rounded-lg bg-indigo-50 p-4 text-sm space-y-1"
        >
          {messages.map((message, i) => (
            <li key={i}>{message}</li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-3">
        <input
          aria-label="Tìm tài liệu"
          placeholder="Tìm theo tên file…"
          maxLength={100}
          value={search}
          className={fieldClass}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <input
          aria-label="Lọc danh mục"
          placeholder="Lọc theo danh mục"
          maxLength={80}
          value={category}
          className={fieldClass}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Lọc trạng thái"
          value={status}
          className={fieldClass}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Tất cả trạng thái</option>
          {documentStatus.options
            .filter((s) => s !== "deleted")
            .map((s) => (
              <option key={s} value={s}>
                {labels[s]}
              </option>
            ))}
        </select>
        <button className={buttonClass} onClick={() => void refresh()}>
          Làm mới
        </button>
      </div>
      {query.isError && (
        <p role="alert" className="text-red-700">
          {errorMessage(query.error)}{" "}
          <button onClick={() => void query.refetch()}>Thử lại</button>
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Danh sách tài liệu</caption>
          <thead className="bg-gray-50">
            <tr>
              {[
                "Tên tài liệu",
                "Danh mục",
                "Dung lượng",
                "Trạng thái",
                "Ngày tải",
                "Thao tác",
              ].map((h) => (
                <th key={h} className="p-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {query.isPending ? (
              <tr>
                <td colSpan={6} className="p-8 text-center">
                  Đang tải…
                </td>
              </tr>
            ) : !docs.length ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">
                  Chưa có tài liệu phù hợp.
                </td>
              </tr>
            ) : (
              docs.map((item) => (
                <tr key={item.id} className="border-t border-gray-100">
                  <td className="p-4 max-w-xs break-words font-medium">
                    {item.filename}
                  </td>
                  <td className="p-4">{item.category}</td>
                  <td className="p-4 whitespace-nowrap">
                    {(item.size / 1024).toFixed(1)} KB
                  </td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${item.processing_status.includes("failed") ? "bg-red-50 text-red-700" : item.processing_status === "indexed" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}
                    >
                      {labels[item.processing_status]}
                    </span>
                    {item.last_error && (
                      <p className="mt-2 text-xs text-red-600">
                        {item.processing_status === "upload_failed"
                          ? "Chọn lại file này để tải lại."
                          : "Đồng bộ chưa hoàn tất. Có thể thử lại."}
                      </p>
                    )}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {new Date(item.created_at).toLocaleString("vi-VN")}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        className={buttonClass}
                        disabled={busy}
                        onClick={() => open(item)}
                      >
                        Chi tiết
                      </button>
                      <button
                        className={buttonClass}
                        disabled={
                          busy ||
                          !item.storage_key ||
                          [
                            "pending_delete",
                            "deleting",
                            "delete_failed",
                          ].includes(item.processing_status)
                        }
                        onClick={() =>
                          void action(
                            () => download(item),
                            "Đã tải tài liệu xuống.",
                          )
                        }
                      >
                        Tải xuống
                      </button>
                      {["failed", "delete_failed"].includes(
                        item.processing_status,
                      ) && (
                        <button
                          className={buttonClass}
                          disabled={busy}
                          onClick={() =>
                            void action(
                              () => documentsApi.retry(item.id),
                              "Đã đưa vào hàng đợi thử lại.",
                            )
                          }
                        >
                          Thử lại
                        </button>
                      )}
                      <button
                        className={`${buttonClass} text-red-700`}
                        disabled={
                          busy ||
                          [
                            "uploading",
                            "processing",
                            "deleting",
                            "pending_delete",
                          ].includes(item.processing_status)
                        }
                        onClick={() => {
                          if (
                            window.confirm(
                              `Xóa tài liệu “${item.filename}” và dữ liệu đã lập chỉ mục?`,
                            )
                          )
                            void action(async () => {
                              await documentsApi.remove(item.id);
                              if (selectedId === item.id)
                                setSelectedId(undefined);
                            }, "Đã yêu cầu xóa. Tài liệu sẽ biến mất khi đồng bộ hoàn tất.");
                        }}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <nav
        aria-label="Phân trang tài liệu"
        className="flex justify-between items-center text-sm"
      >
        <span>
          {paging?.total ?? 0} tài liệu • Trang {page}/
          {Math.max(1, paging?.totalPages ?? 1)}
        </span>
        <div className="flex gap-2">
          <button
            className={buttonClass}
            disabled={page <= 1 || query.isFetching}
            onClick={() => setPage((p) => p - 1)}
          >
            Trước
          </button>
          <button
            className={buttonClass}
            disabled={!paging?.hasNext || query.isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            Sau
          </button>
        </div>
      </nav>
      {selectedId && (
        <div
          className="rounded-xl border border-gray-200 bg-white p-5 space-y-4"
          aria-label="Chi tiết tài liệu"
        >
          <div className="flex justify-between">
            <h2 className="font-semibold">Chi tiết tài liệu</h2>
            <button
              className={buttonClass}
              onClick={() => setSelectedId(undefined)}
            >
              Đóng
            </button>
          </div>
          {detail.isError && <p role="alert">{errorMessage(detail.error)}</p>}
          {doc && (
            <>
              <dl className="grid gap-3 text-sm sm:grid-cols-2 break-all">
                {[
                  ["ID", doc.id],
                  ["SHA-256", doc.checksum],
                  ["MIME", doc.mime_type],
                  ["Người tải", doc.uploaded_by],
                  ["Trạng thái", labels[doc.processing_status]],
                  ["Kiểm duyệt", doc.approval_status ?? "Chưa kiểm duyệt"],
                  [
                    "Cập nhật",
                    new Date(doc.updated_at).toLocaleString("vi-VN"),
                  ],
                  ["Vị trí lưu trữ", doc.storage_key ?? "Chưa lưu"],
                ].map(([name, value]) => (
                  <div key={name}>
                    <dt className="text-gray-500">{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void action(
                    () =>
                      documentsApi.update(doc.id, {
                        filename,
                        category: editCategory,
                      }),
                    "Đã cập nhật tài liệu.",
                  );
                }}
              >
                <label className="text-sm">
                  Tên file
                  <input
                    aria-label="Tên file"
                    required
                    maxLength={255}
                    className={`${fieldClass} block mt-1`}
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                  />
                </label>
                <label className="text-sm">
                  Danh mục
                  <input
                    aria-label="Danh mục chỉnh sửa"
                    required
                    maxLength={80}
                    className={`${fieldClass} block mt-1`}
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                  />
                </label>
                <button
                  className={buttonClass}
                  disabled={
                    busy ||
                    ["pending_delete", "deleting", "delete_failed"].includes(
                      doc.processing_status,
                    )
                  }
                >
                  Lưu thay đổi
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </section>
  );
}
