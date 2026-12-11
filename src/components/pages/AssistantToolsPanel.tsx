"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiClient, errorMessage, isRecord } from "@/services/config";

const LABELS: Record<string, string> = {
  search_doctors: "Tìm bác sĩ theo chuyên khoa",
  search_facilities: "Tìm cơ sở khám",
  check_availability: "Kiểm tra lịch trống",
  recommend_specialty: "Gợi ý chuyên khoa",
  book_appointment: "Đặt lịch khám",
  get_appointment: "Xem lịch hẹn",
  reschedule_appointment: "Đổi lịch khám",
  cancel_appointment: "Hủy lịch khám",
  appointment_reminder: "Nhắc lịch khám",
  check_payment_status: "Trạng thái thanh toán",
  collect_symptoms: "Ghi nhận triệu chứng",
  check_red_flags: "Kiểm tra dấu hiệu nguy hiểm",
  triage_patient: "Đánh giá mức độ khẩn cấp",
  calculate_bmi: "Tính BMI",
  get_vital_signs: "Xem chỉ số sức khỏe",
  get_medical_history: "Xem tiền sử bệnh",
  check_allergies: "Xem dị ứng",
  recommend_health_screening: "Thông tin khám định kỳ",
  medical_rag_search: "Tra cứu tài liệu y khoa",
  verify_medical_claim: "Kiểm chứng thông tin y khoa",
  query_knowledge_graph: "Tra cứu đồ thị tri thức",
  search_clinical_guidelines: "Tra cứu hướng dẫn điều trị",
  summarize_clinical_case: "Tổng hợp ca bệnh",
  suggest_differential_diagnosis: "Tài liệu chẩn đoán phân biệt",
  draft_clinical_note: "Soạn bản nháp bệnh án",
  request_human_review: "Yêu cầu bác sĩ kiểm duyệt",
};
const FIELD_LABELS: Record<string, string> = {
  answer: "Phản hồi",
  structured_data: "Thông tin chi tiết",
  action: "Thao tác chờ xác nhận",
  arguments: "Thông tin đã chọn",
  tool: "Thao tác",
  requires_confirmation: "Cần xác nhận",
  requires_human_review: "Cần bác sĩ kiểm duyệt",
  expires_in_seconds: "Hiệu lực xác nhận (giây)",
  suggested_actions: "Chức năng gợi ý",
  agent: "Trợ lý phụ trách",
  intent: "Nhu cầu",
  errors: "Lỗi",
  message: "Thông tin",
  name: "Tên",
  academicTitle: "Học hàm",
  academicDegree: "Học vị",
  additionalImages: "Hình ảnh bổ sung",
  date: "Ngày",
  timeSlot: "Giờ khám",
  availableSlots: "Khung giờ còn trống",
  status: "Trạng thái",
  urgency: "Mức độ cần hỗ trợ",
  positiveRedFlags: "Dấu hiệu nguy hiểm",
  unansweredRedFlags: "Câu hỏi chưa trả lời",
  specialties: "Chuyên khoa",
  data: "Kết quả",
  content: "Nội dung bản nháp",
  paymentStatus: "Thanh toán",
  totalAmount: "Tổng tiền",
  allergies: "Dị ứng",
  medicalHistory: "Tiền sử",
  vitals: "Chỉ số",
  source: "Nguồn",
  sources: "Nguồn tham khảo",
  measuredAt: "Thời điểm đo",
  temperatureC: "Nhiệt độ (°C)",
  oxygenSaturation: "SpO₂ (%)",
  heartRate: "Nhịp tim",
  systolic: "Huyết áp tâm thu",
  diastolic: "Huyết áp tâm trương",
  value: "Giá trị",
  category: "Phân loại",
  unit: "Đơn vị",
  interpretation: "Diễn giải",
  citations: "Tài liệu dẫn chứng",
  source_name: "Tên tài liệu",
  source_uri: "Đường dẫn",
  description: "Mô tả",
  onset: "Khởi phát",
  severity: "Mức độ",
  address: "Địa chỉ",
  remindAt: "Nhắc lúc",
  requiresClinicianReview: "Cần bác sĩ đánh giá",
  requires_clinician_review: "Cần bác sĩ đánh giá",
};
const VALUES: Record<string, string> = {
  emergency: "Cần cấp cứu",
  needs_information: "Cần thêm thông tin",
  clinician_assessment_required: "Cần nhân viên y tế đánh giá",
  not_recorded: "Chưa ghi nhận",
  recorded: "Đã ghi nhận",
  patient_reported_unverified: "Bệnh nhân tự khai — chưa kiểm chứng",
  pending_review: "Đang chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Đã từ chối",
  draft: "Bản nháp",
  pending: "Đang chờ",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  paid: "Đã thanh toán",
  refunded: "Đã hoàn tiền",
  underweight: "Thiếu cân",
  healthy_weight: "Trong khoảng tham chiếu",
  overweight: "Thừa cân",
  obesity: "Béo phì",
  requires_age_specific_assessment: "Cần đánh giá BMI theo tuổi",
  severeBreathingDifficulty: "Khó thở nặng",
  chestPain: "Đau ngực",
  strokeSigns: "Dấu hiệu đột quỵ",
  unconscious: "Mất ý thức",
  severeBleeding: "Chảy máu nhiều",
};
const HIDDEN = new Set([
  "_id",
  "id",
  "__v",
  "patientId",
  "authorId",
  "reviewerId",
  "doctorId",
  "planId",
  "specialtyId",
  "appointmentId",
  "conversation_id",
  "message_id",
  "confirmation_id",
  "request_id",
  "workflow_id",
  "resume_token",
  "evidence_refs",
  "pagination",
  "createdAt",
  "updatedAt",
  "careTeamIds",
  "specialtyIds",
  "steps_completed",
  "specialists_used",
  "source_revision",
]);
export function Result({ value }: { value: unknown }) {
  if (value === null || value === undefined)
    return <span>Chưa có dữ liệu</span>;
  if (typeof value === "boolean") return <span>{value ? "Có" : "Không"}</span>;
  if (typeof value === "string") {
    if (/^https:\/\//.test(value))
      return (
        <a
          className="text-blue-700 underline break-all"
          href={value}
          target="_blank"
          rel="noreferrer"
        >
          {value}
        </a>
      );
    return (
      <span className="whitespace-pre-wrap">{VALUES[value] || value}</span>
    );
  }
  if (Array.isArray(value))
    return value.length ? (
      <ul className="space-y-2">
        {value.map((item, index) => (
          <li key={index} className="border-l-2 border-blue-100 pl-3">
            <Result value={item} />
          </li>
        ))}
      </ul>
    ) : (
      <span>Không có kết quả</span>
    );
  if (isRecord(value))
    return (
      <dl className="space-y-2">
        {Object.entries(value)
          .filter(([key]) => !HIDDEN.has(key))
          .map(([key, item]) => (
            <div key={key}>
              <dt className="font-medium text-slate-600">
                {FIELD_LABELS[key] || LABELS[key] || key}
              </dt>
              <dd className="pl-2">
                <Result value={item} />
              </dd>
            </div>
          ))}
      </dl>
    );
  return <span>{String(value)}</span>;
}
type Option = { id: string; label: string };
type Tool = { name: string; group: string };
function options(value: unknown, category: string): Option[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((item) => ({
      id: String(item.id || item._id || ""),
      label: String(
        item.name ||
          (category === "appointments"
            ? `${String(item.date).slice(0, 10)} · ${item.timeSlot} · ${VALUES[String(item.status)] || item.status}`
            : category === "orders"
              ? `${item.type} · ${item.totalAmount} · ${VALUES[String(item.paymentStatus)] || item.paymentStatus}`
              : `${LABELS[String(item.kind)] || item.kind} · ${VALUES[String(item.status)] || item.status}`),
      ),
    }))
    .filter((item) => item.id);
}
const FLAG_LABELS = {
  severeBreathingDifficulty: "Đang khó thở nặng",
  chestPain: "Đang đau ngực",
  strokeSigns: "Méo miệng, yếu tay/chân hoặc nói khó đột ngột",
  unconscious: "Mất ý thức",
  severeBleeding: "Chảy máu nhiều không cầm",
};
const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white p-2 text-sm text-slate-900";

export function AssistantToolsPanel() {
  const { user } = useAuth();
  const [tools, setTools] = useState<Tool[]>([]);
  const [group, setGroup] = useState("booking");
  const [tool, setTool] = useState("search_doctors");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, string>>({});
  const [lists, setLists] = useState<Record<string, Option[]>>({});
  const [slots, setSlots] = useState<string[]>([]);
  const [planId, setPlanId] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<unknown>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [record, setRecord] = useState({
    medicalHistory: "",
    allergies: "",
    medications: "",
    careTeamIds: "",
  });
  const [vitals, setVitals] = useState<Record<string, string>>({});
  const [reminders, setReminders] = useState<unknown[]>([]);
  const [reviews, setReviews] = useState<Record<string, unknown>[]>([]);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [healthLoaded, setHealthLoaded] = useState(false);
  const identity = user?.id;
  async function loadLists() {
    const data: unknown = (await apiClient.get("/assistant/options")).data;
    if (!isRecord(data)) throw new Error("Không đọc được danh mục");
    setLists(
      Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, options(value, key)]),
      ),
    );
  }
  useEffect(() => {
    let active = true;
    setResult(undefined);
    setError("");
    setHealthLoaded(false);
    setReminders([]);
    setReviews([]);
    setTools([]);
    setLists({});
    setFields({});
    setFlags({});
    setConfirmed(false);
    setRecord({
      medicalHistory: "",
      allergies: "",
      medications: "",
      careTeamIds: "",
    });
    setVitals({});
    if (!identity) return;
    async function initialize() {
      try {
        const responses = await Promise.all(
          [
            "/assistant/tools",
            "/assistant/options",
            "/assistant/health-record",
          ].map((path) => apiClient.get(path)),
        );
        if (!active) return;
        const [catalog, data, health]: unknown[] = responses.map(
          (response) => response.data,
        );
        if (Array.isArray(catalog)) setTools(catalog as Tool[]);
        if (isRecord(data))
          setLists(
            Object.fromEntries(
              Object.entries(data).map(([key, value]) => [
                key,
                options(value, key),
              ]),
            ),
          );
        if (isRecord(health)) {
          setRecord({
            medicalHistory: Array.isArray(health.medicalHistory)
              ? health.medicalHistory.join("\n")
              : "",
            allergies: Array.isArray(health.allergies)
              ? health.allergies.join("\n")
              : "",
            medications: Array.isArray(health.medications)
              ? health.medications.join("\n")
              : "",
            careTeamIds: Array.isArray(health.careTeamIds)
              ? health.careTeamIds.join(",")
              : "",
          });
          if (isRecord(health.vitals))
            setVitals(
              Object.fromEntries(
                Object.entries(health.vitals).map(([key, value]) => [
                  key,
                  String(value),
                ]),
              ),
            );
        }
        setHealthLoaded(true);
      } catch (err) {
        if (active) setError(errorMessage(err));
      }
    }
    async function refreshReminders() {
      try {
        const data: unknown = (await apiClient.get("/assistant/reminders"))
          .data;
        if (active && Array.isArray(data)) setReminders(data);
      } catch (err) {
        if (active) setError(errorMessage(err));
      }
    }
    void initialize();
    void refreshReminders();
    const timer = setInterval(() => {
      void refreshReminders();
    }, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [identity]);

  const set = (name: string, value: string) => {
    setFields((previous) => ({ ...previous, [name]: value }));
    setConfirmed(false);
  };
  const selectTool = (name: string) => {
    setTool(name);
    setFields({});
    setFlags({});
    setConfirmed(false);
    setResult(undefined);
    setError("");
    setSlots([]);
    setPlanId("");
  };
  const queryTools = [
    "search_doctors",
    "search_facilities",
    "recommend_specialty",
    "recommend_health_screening",
    "medical_rag_search",
    "verify_medical_claim",
    "query_knowledge_graph",
    "search_clinical_guidelines",
    "suggest_differential_diagnosis",
  ];
  const symptomsTools = [
    "collect_symptoms",
    "check_red_flags",
    "triage_patient",
  ];
  const selectionTools = [
    "check_availability",
    "book_appointment",
    "reschedule_appointment",
  ];
  const appointmentTools = [
    "get_appointment",
    "reschedule_appointment",
    "cancel_appointment",
    "appointment_reminder",
  ];
  const mutation = [
    "book_appointment",
    "reschedule_appointment",
    "cancel_appointment",
  ].includes(tool);
  function field(name: string, label: string, type = "text", required = true) {
    return (
      <label className="block space-y-1" key={name}>
        <span className="text-sm font-medium">{label}</span>
        <input
          className={inputClass}
          type={type}
          step={type === "number" ? "any" : undefined}
          required={required}
          value={fields[name] || ""}
          onChange={(event) => set(name, event.target.value)}
        />
      </label>
    );
  }
  function select(
    name: string,
    label: string,
    list: Option[],
    required = false,
  ) {
    return (
      <label className="block space-y-1" key={name}>
        <span className="text-sm font-medium">{label}</span>
        <select
          className={inputClass}
          required={required}
          value={fields[name] || ""}
          onChange={(event) => {
            set(name, event.target.value);
            if (name === "doctorId") {
              setSlots([]);
              setPlanId("");
            }
          }}
        >
          <option value="">Chọn {label.toLowerCase()}</option>
          {list.map((item) => (
            <option value={item.id} key={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  async function availability() {
    setBusy(true);
    setError("");
    setSlots([]);
    setPlanId("");
    try {
      const data: unknown = (
        await apiClient.post("/assistant/run", {
          tool: "check_availability",
          doctorId: fields.doctorId,
          date: fields.date,
        })
      ).data;
      if (!isRecord(data)) throw new Error("Không đọc được lịch trống");
      setSlots(
        Array.isArray(data.availableSlots)
          ? data.availableSlots.map(String)
          : [],
      );
      setPlanId(String(data.planId || ""));
      set("timeSlot", "");
      setResult(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function run(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(undefined);
    try {
      const payload: Record<string, unknown> = {
        tool,
        ...Object.fromEntries(
          Object.entries(fields).filter(([, value]) => value !== ""),
        ),
      };
      if (mutation) payload.confirmed = confirmed;
      if (tool === "calculate_bmi")
        for (const name of ["weightKg", "heightCm", "age"])
          payload[name] = Number(fields[name]);
      if (symptomsTools.includes(tool)) {
        payload.symptoms = {
          description: fields.description,
          onset: fields.onset,
          ...(fields.severity ? { severity: Number(fields.severity) } : {}),
          ...Object.fromEntries(
            Object.entries(flags)
              .filter(([, value]) => value !== "")
              .map(([key, value]) => [key, value === "yes"]),
          ),
        };
        delete payload.description;
        delete payload.onset;
        delete payload.severity;
      }
      if (["book_appointment", "reschedule_appointment"].includes(tool))
        payload.planId = planId;
      if (fields.remindAt)
        payload.remindAt = new Date(fields.remindAt).toISOString();
      delete payload.confirmed;
      const { tool: selectedTool, ...arguments_ } = payload;
      const data: unknown = (
        await apiClient.post("/assistant/agent/chat", {
          message: LABELS[tool],
          action: { tool: selectedTool, arguments: arguments_ },
        })
      ).data;
      setResult(data);
      setConfirmed(false);
      await loadLists();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function saveRecord(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body: Record<string, unknown> = Object.fromEntries(
        Object.entries(record).map(([key, value]) => [
          key,
          value
            .split(key === "careTeamIds" ? "," : "\n")
            .map((item) => item.trim())
            .filter(Boolean),
        ]),
      );
      if (vitals.measuredAt)
        body.vitals = {
          measuredAt: new Date(vitals.measuredAt).toISOString(),
          ...Object.fromEntries(
            Object.entries(vitals)
              .filter(([key, value]) => key !== "measuredAt" && value !== "")
              .map(([key, value]) => [key, Number(value)]),
          ),
        };
      await apiClient.put("/assistant/health-record", body);
      setResult({
        message:
          "Đã lưu hồ sơ tự khai. Bác sĩ cần kiểm chứng trước khi sử dụng.",
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function loadReviews() {
    setBusy(true);
    setError("");
    try {
      const data: unknown = (await apiClient.get("/assistant/reviews")).data;
      setReviews(Array.isArray(data) ? data.filter(isRecord) : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function decide(id: string, decision: string) {
    setBusy(true);
    setError("");
    try {
      await apiClient.post(`/assistant/reviews/${id}/decision`, {
        decision,
        note: reviewNotes[id] || "",
      });
      await loadReviews();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  if (!user)
    return (
      <section className="rounded-2xl border bg-white p-6">
        <h2 className="text-xl font-semibold">Đặt lịch và kiểm tra sức khỏe</h2>
        <p className="mt-2">
          Vui lòng{" "}
          <a className="text-blue-700 underline" href="/login">
            đăng nhập
          </a>{" "}
          để sử dụng các công cụ.
        </p>
      </section>
    );
  return (
    <section className="mb-8 space-y-5 rounded-2xl border border-blue-100 bg-white p-6 text-slate-900">
      <div>
        <h2 className="text-2xl font-semibold">Đặt lịch và hỗ trợ sức khỏe</h2>
        <p className="mt-1 text-sm text-slate-600">
          Thông tin hỗ trợ cần được nhân viên y tế đánh giá. Nếu có dấu hiệu
          nguy hiểm, hãy tìm trợ giúp y tế khẩn cấp.
        </p>
      </div>
      {!!reminders.length && (
        <aside role="status" className="rounded-xl bg-amber-50 p-4">
          <h3 className="font-semibold">Lịch hẹn cần nhắc</h3>
          <Result value={reminders} />
        </aside>
      )}
      <div className="flex flex-wrap gap-2" aria-label="Nhóm trợ lý">
        {[
          ["booking", "Đặt lịch khám"],
          ["health", "Kiểm tra sức khỏe"],
          ...(tools.some((item) => item.group === "clinical")
            ? [["clinical", "Hỗ trợ bác sĩ"]]
            : []),
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={group === key}
            onClick={() => {
              setGroup(key);
              selectTool(
                tools.find((item) => item.group === key)?.name ||
                  "search_doctors",
              );
            }}
            className={`rounded-full px-4 py-2 ${group === key ? "bg-blue-700 text-white" : "bg-slate-100"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={run} className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-1 md:col-span-2">
          <span className="text-sm font-medium">Chức năng</span>
          <select
            className={inputClass}
            value={tool}
            onChange={(event) => selectTool(event.target.value)}
          >
            {tools
              .filter(
                (item) =>
                  item.group === group ||
                  (group === "health" && item.name === "recommend_specialty"),
              )
              .map((item) => (
                <option key={item.name} value={item.name}>
                  {LABELS[item.name]}
                </option>
              ))}
          </select>
        </label>
        {queryTools.includes(tool) &&
          field(
            "query",
            tool === "recommend_specialty"
              ? "Chuyên khoa hoặc vấn đề cần tìm"
              : "Nội dung cần tra cứu",
            "text",
            !["search_doctors", "search_facilities"].includes(tool),
          )}
        {["search_doctors", "search_facilities"].includes(tool) &&
          select("specialtyId", "Chuyên khoa", lists.specialties || [])}
        {selectionTools.includes(tool) && (
          <>
            {select("doctorId", "Bác sĩ", lists.doctors || [], true)}
            <label className="block space-y-1">
              <span className="text-sm font-medium">Ngày khám</span>
              <input
                className={inputClass}
                type="date"
                required
                value={fields.date || ""}
                onChange={(event) => {
                  set("date", event.target.value);
                  setSlots([]);
                  setPlanId("");
                }}
              />
            </label>
          </>
        )}
        {["book_appointment", "reschedule_appointment"].includes(tool) && (
          <>
            <button
              className="rounded-xl bg-slate-100 p-2"
              type="button"
              disabled={busy || !fields.doctorId || !fields.date}
              onClick={() => {
                void availability();
              }}
            >
              Tìm khung giờ còn trống
            </button>
            {select(
              "timeSlot",
              "Khung giờ",
              slots.map((slot) => ({ id: slot, label: slot })),
              true,
            )}
            {field("reason", "Lý do khám", "text", false)}
          </>
        )}
        {appointmentTools.includes(tool) &&
          select("appointmentId", "Lịch hẹn", lists.appointments || [], true)}
        {tool === "cancel_appointment" &&
          field("reason", "Lý do hủy", "text", false)}
        {tool === "appointment_reminder" &&
          field("remindAt", "Thời điểm nhắc trong ứng dụng", "datetime-local")}
        {tool === "check_payment_status" &&
          select("orderId", "Đơn thanh toán", lists.orders || [], true)}
        {tool === "calculate_bmi" && (
          <>
            {field("weightKg", "Cân nặng (kg)", "number")}
            {field("heightCm", "Chiều cao (cm)", "number")}
            {field("age", "Tuổi", "number")}
          </>
        )}
        {symptomsTools.includes(tool) && (
          <>
            {field("description", "Triệu chứng đang gặp")}
            {field("onset", "Bắt đầu khi nào?", "text", false)}
            {field("severity", "Mức độ khó chịu (0–10)", "number", false)}
            {Object.entries(FLAG_LABELS).map(([key, label]) => (
              <label key={key} className="block space-y-1">
                <span className="text-sm font-medium">{label}</span>
                <select
                  className={inputClass}
                  value={flags[key] || ""}
                  onChange={(event) =>
                    setFlags((previous) => ({
                      ...previous,
                      [key]: event.target.value,
                    }))
                  }
                >
                  <option value="">Chưa trả lời</option>
                  <option value="yes">Có</option>
                  <option value="no">Không</option>
                </select>
              </label>
            ))}
          </>
        )}
        {group === "clinical" &&
          ["summarize_clinical_case", "draft_clinical_note"].includes(tool) &&
          select(
            "patientId",
            "Bệnh nhân đã cho phép truy cập",
            lists.patients || [],
            true,
          )}
        {group === "health" &&
          user.role !== "customer" &&
          [
            "get_vital_signs",
            "get_medical_history",
            "check_allergies",
          ].includes(tool) &&
          select(
            "patientId",
            "Bệnh nhân đã cho phép truy cập",
            lists.patients || [],
          )}
        {group === "clinical" && (
          <p className="text-sm text-slate-600 md:col-span-2">
            Tra cứu bằng chủ đề đã bỏ thông tin định danh. Bản nháp chỉ dùng các
            dữ kiện đã ghi nhận và không tự cập nhật bệnh án.
          </p>
        )}
        {tool === "request_human_review" && (
          <>
            {select("draftId", "Bản nháp", lists.drafts || [], true)}
            {select(
              "reviewerId",
              "Bác sĩ kiểm duyệt",
              (lists.reviewers || []).filter((item) => item.id !== user.id),
              true,
            )}
          </>
        )}
        {mutation && (
          <label className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 md:col-span-2">
            <input
              type="checkbox"
              required
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            <span>
              Tôi xác nhận {LABELS[tool].toLowerCase()} với thông tin đã chọn.
            </span>
          </label>
        )}
        <button
          disabled={busy || !tools.length}
          type="submit"
          className="rounded-xl bg-blue-700 px-5 py-3 font-medium text-white disabled:opacity-50 md:col-span-2"
        >
          {busy ? "Đang xử lý…" : LABELS[tool]}
        </button>
      </form>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}
      {result !== undefined && (
        <div aria-live="polite" className="rounded-xl bg-slate-50 p-4">
          <h3 className="mb-3 font-semibold">Kết quả</h3>
          <Result value={result} />
          {isRecord(result) &&
            result.requires_confirmation === true &&
            typeof result.confirmation_id === "string" && (
              <button
                type="button"
                disabled={busy}
                className="mt-3 rounded bg-blue-700 px-4 py-2 text-white"
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  const confirmationId = result.confirmation_id;
                  // Remove the button before sending: an unknown outcome must be reconciled in Core.
                  setResult({ ...result, requires_confirmation: false });
                  try {
                    const response: unknown = (
                      await apiClient.post("/assistant/agent/confirm", {
                        confirmation_id: confirmationId,
                        confirmed: true,
                      })
                    ).data;
                    setResult(response);
                    await loadLists();
                  } catch (err) {
                    setError(errorMessage(err));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Xác nhận thực hiện thông tin ở trên
              </button>
            )}
        </div>
      )}
      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer font-medium">
          Hồ sơ sức khỏe tự khai và quyền truy cập
        </summary>
        <form onSubmit={saveRecord} className="mt-4 grid gap-4 md:grid-cols-2">
          {(["medicalHistory", "allergies", "medications"] as const).map(
            (key) => (
              <label className="block" key={key}>
                <span className="text-sm font-medium">
                  {key === "medicalHistory"
                    ? "Tiền sử bệnh"
                    : key === "allergies"
                      ? "Dị ứng (để trống nếu chưa biết)"
                      : "Thuốc đang sử dụng"}{" "}
                  — mỗi mục một dòng
                </span>
                <textarea
                  className={inputClass}
                  value={record[key]}
                  onChange={(event) =>
                    setRecord((previous) => ({
                      ...previous,
                      [key]: event.target.value,
                    }))
                  }
                />
              </label>
            ),
          )}
          <label className="block">
            <span className="text-sm font-medium">
              Cho phép bác sĩ đọc hồ sơ (giữ Ctrl/Cmd để chọn nhiều)
            </span>
            <select
              multiple
              className={inputClass}
              value={record.careTeamIds.split(",").filter(Boolean)}
              onChange={(event) =>
                setRecord((previous) => ({
                  ...previous,
                  careTeamIds: Array.from(event.target.selectedOptions)
                    .map((item) => item.value)
                    .join(","),
                }))
              }
            >
              {(lists.reviewers || []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Thời điểm đo chỉ số</span>
            <input
              className={inputClass}
              type="datetime-local"
              value={
                vitals.measuredAt
                  ? new Date(
                      new Date(vitals.measuredAt).getTime() -
                        new Date().getTimezoneOffset() * 60000,
                    )
                      .toISOString()
                      .slice(0, 16)
                  : ""
              }
              onChange={(event) =>
                setVitals((previous) => ({
                  ...previous,
                  measuredAt: event.target.value
                    ? new Date(event.target.value).toISOString()
                    : "",
                }))
              }
            />
          </label>
          {[
            "temperatureC",
            "oxygenSaturation",
            "heartRate",
            "systolic",
            "diastolic",
          ].map((key) => (
            <label className="block" key={key}>
              <span className="text-sm font-medium">{FIELD_LABELS[key]}</span>
              <input
                className={inputClass}
                type="number"
                step="any"
                value={vitals[key] || ""}
                onChange={(event) =>
                  setVitals((previous) => ({
                    ...previous,
                    [key]: event.target.value,
                  }))
                }
              />
            </label>
          ))}
          <button
            disabled={busy || !healthLoaded}
            className="rounded-xl bg-slate-800 p-3 text-white md:col-span-2"
          >
            Lưu hồ sơ tự khai
          </button>
        </form>
      </details>
      {user.role !== "customer" && (
        <details className="rounded-xl border p-4">
          <summary className="cursor-pointer font-medium">
            Bản nháp được giao kiểm duyệt
          </summary>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              void loadReviews();
            }}
            className="my-3 rounded-lg bg-slate-100 p-2"
          >
            Tải danh sách chờ duyệt
          </button>
          {reviews.map((item) => (
            <article
              className="mb-4 rounded-xl border p-4"
              key={String(item._id)}
            >
              <Result value={item} />
              <label className="mt-3 block">
                Ghi chú kiểm duyệt
                <textarea
                  className={inputClass}
                  value={reviewNotes[String(item._id)] || ""}
                  onChange={(event) =>
                    setReviewNotes((previous) => ({
                      ...previous,
                      [String(item._id)]: event.target.value,
                    }))
                  }
                />
              </label>
              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg bg-green-700 p-2 text-white"
                  onClick={() => {
                    void decide(String(item._id), "approved");
                  }}
                >
                  Duyệt bản nháp
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg bg-red-700 p-2 text-white"
                  onClick={() => {
                    void decide(String(item._id), "rejected");
                  }}
                >
                  Từ chối
                </button>
              </div>
            </article>
          ))}
        </details>
      )}
    </section>
  );
}
