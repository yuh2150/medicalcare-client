"use client";

import { useEffect, useState } from "react";
import { apiClient, errorMessage, isRecord } from "@/services/config";

export default function SkinResearchPage() {
  const [enabled, setEnabled] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [heatmap, setHeatmap] = useState("");
  useEffect(() => {
    let active = true;
    apiClient.get("/assistant/skin-research/status").then(({ data }) => {
      if (active) setEnabled(isRecord(data) && data.enabled === true);
    }).catch((err: unknown) => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, []);
  useEffect(() => () => { if (heatmap) URL.revokeObjectURL(heatmap); }, [heatmap]);
  async function analyze() {
    if (!file || busy) return;
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size === 0 ||
      file.size > 10 * 1024 * 1024
    ) {
      setError("Chọn ảnh PNG, JPEG hoặc WebP tối đa 10 MB."); return;
    }
    setBusy(true); setError(""); setStatus(""); setHeatmap("");
    try {
      const form = new FormData(); form.append("file", file);
      const { data }: { data: unknown } = await apiClient.post("/assistant/skin-research/predict", form);
      if (!isRecord(data) || data.release !== "BLOCKED" || data.abstained !== true)
        throw new Error("Kết quả không hợp lệ.");
      setStatus(data.status === "MODEL_UNAVAILABLE" ? "Model chưa sẵn sàng." :
        "Model từ chối kết luận. Kết quả thử nghiệm cần được kiểm duyệt, không phải chẩn đoán.");
      if (data.explanation_status === "AVAILABLE" && typeof data.gradcam_artifact_id === "string") {
        const response = await apiClient.get(`/assistant/skin-research/artifacts/${encodeURIComponent(data.gradcam_artifact_id)}`,
          { responseType: "blob" });
        setHeatmap(URL.createObjectURL(response.data as Blob));
      }
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 p-6">
    <h1 className="text-2xl font-semibold">Kiểm chứng model ảnh da</h1>
    <p>Chỉ dành cho nghiên cứu trên staging. Model chưa được duyệt sử dụng lâm sàng.</p>
    {!enabled && <p role="status">Chức năng thử nghiệm hiện đang tắt.</p>}
    <label className="block">Ảnh kiểm thử
      <input aria-label="Ảnh kiểm thử" className="block" type="file" accept="image/png,image/jpeg,image/webp"
        disabled={!enabled || busy} onChange={(event) => { setFile(event.target.files?.[0] ?? null); setStatus(""); setHeatmap(""); }} />
    </label>
    <button className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50"
      disabled={!enabled || !file || busy} onClick={() => void analyze()}>{busy ? "Đang kiểm tra…" : "Kiểm tra ảnh"}</button>
    {error && <p role="alert">{error}</p>}
    {status && <p role="status">{status}</p>}
    {heatmap && <figure>
      {/* eslint-disable-next-line @next/next/no-img-element -- authenticated blob response */}
      <img src={heatmap} alt="Vùng ảnh ảnh hưởng đến mô hình" width={224} height={224} />
      <figcaption>Grad-CAM thể hiện vùng ảnh ảnh hưởng đến mô hình; không xác nhận bệnh hoặc mức độ nặng.</figcaption>
    </figure>}
  </section>;
}
