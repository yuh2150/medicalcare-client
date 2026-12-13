import { z } from "zod";
import { apiClient } from "./config";
import { parsePage } from "./models";

export const documentStatus = z.enum([
  "uploading",
  "upload_failed",
  "pending",
  "processing",
  "indexed",
  "failed",
  "pending_delete",
  "deleting",
  "delete_failed",
  "deleted",
]);
export const managedDocumentSchema = z.object({
  id: z.string(),
  filename: z.string(),
  storage_key: z.string().optional(),
  mime_type: z.string(),
  size: z.number(),
  category: z.string(),
  checksum: z.string(),
  uploaded_by: z.string(),
  processing_status: documentStatus,
  created_at: z.string(),
  updated_at: z.string(),
  last_error: z.string().optional(),
  approval_status: z.string().optional(),
});
export type ManagedDocument = z.infer<typeof managedDocumentSchema>;
export interface DocumentsFilter {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  status?: string;
}
export const documentsApi = {
  async list(params: DocumentsFilter) {
    return parsePage(
      managedDocumentSchema,
      (await apiClient.get<unknown>("/documents", { params })).data,
    );
  },
  async detail(id: string) {
    return managedDocumentSchema.parse(
      (await apiClient.get<unknown>(`/documents/${id}`)).data,
    );
  },
  async upload(file: File, category: string) {
    const form = new FormData();
    form.append("file", file);
    form.append("category", category);
    return managedDocumentSchema.parse(
      (await apiClient.post<unknown>("/documents", form, { timeout: 90000 }))
        .data,
    );
  },
  async update(id: string, input: { filename: string; category: string }) {
    return managedDocumentSchema.parse(
      (await apiClient.patch<unknown>(`/documents/${id}`, input)).data,
    );
  },
  async remove(id: string) {
    return managedDocumentSchema.parse(
      (await apiClient.delete<unknown>(`/documents/${id}`)).data,
    );
  },
  async retry(id: string) {
    return managedDocumentSchema.parse(
      (await apiClient.post<unknown>(`/documents/${id}/retry`)).data,
    );
  },
  async download(id: string) {
    return (
      await apiClient.get<Blob>(`/documents/${id}/download`, {
        responseType: "blob",
        timeout: 90000,
      })
    ).data;
  },
};
