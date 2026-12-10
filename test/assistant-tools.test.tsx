import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import MockAdapter from "axios-mock-adapter";
import { apiClient } from "../src/services/config";
import { AssistantToolsPanel } from "../src/components/pages/AssistantToolsPanel";

const auth = vi.hoisted(() => ({
  user: { id: "a".repeat(24), role: "customer" } as {
    id: string;
    role: string;
  } | null,
}));
vi.mock("../src/context/AuthContext", () => ({ useAuth: () => auth }));
const mock = new MockAdapter(apiClient);
const envelope = (data: unknown) => ({ success: true, data });
beforeEach(() => {
  auth.user = { id: "a".repeat(24), role: "customer" };
  mock.onGet("/assistant/tools").reply(
    200,
    envelope([
      { name: "search_doctors", group: "booking" },
      { name: "collect_symptoms", group: "health" },
      { name: "calculate_bmi", group: "health" },
    ]),
  );
  mock
    .onGet("/assistant/options")
    .reply(200, envelope({ doctors: [], specialties: [], reviewers: [] }));
  mock.onGet("/assistant/health-record").reply(200, envelope(null));
  mock.onGet("/assistant/reminders").reply(200, envelope([]));
});
afterEach(() => {
  cleanup();
  mock.reset();
});
it("asks signed-out users to log in", () => {
  auth.user = null;
  render(<AssistantToolsPanel />);
  expect(
    screen.getByRole("link", { name: "đăng nhập" }).getAttribute("href"),
  ).toBe("/login");
});
it("preserves unanswered red flags and submits explicit positive findings", async () => {
  mock
    .onPost("/assistant/agent/chat")
    .reply(
      201,
      envelope({ urgency: "emergency", message: "Seek immediate help" }),
    );
  render(<AssistantToolsPanel />);
  await waitFor(() =>
    expect(
      screen.getByRole("option", { name: "Tìm bác sĩ theo chuyên khoa" }),
    ).toBeTruthy(),
  );
  fireEvent.click(screen.getByRole("button", { name: "Kiểm tra sức khỏe" }));
  fireEvent.change(screen.getByLabelText("Triệu chứng đang gặp"), {
    target: { value: "Đau ngực" },
  });
  fireEvent.change(screen.getByLabelText("Đang đau ngực"), {
    target: { value: "yes" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Ghi nhận triệu chứng" }));
  await screen.findByText("Seek immediate help");
  const sent = JSON.parse(mock.history.post[0].data);
  expect(sent.action.arguments.symptoms.chestPain).toBe(true);
  expect(sent.action.arguments.symptoms).not.toHaveProperty("severeBleeding");
  expect(sent.action.arguments).not.toHaveProperty("patientId");
});
it("displays API failures without inventing a successful result", async () => {
  mock
    .onPost("/assistant/agent/chat")
    .reply(503, { message: "Dependency unavailable" });
  render(<AssistantToolsPanel />);
  await waitFor(() =>
    expect(
      screen.getByRole("option", { name: "Tìm bác sĩ theo chuyên khoa" }),
    ).toBeTruthy(),
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Tìm bác sĩ theo chuyên khoa" }),
  );
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Dependency unavailable",
  );
  expect(screen.queryByText("Kết quả")).toBeNull();
});

it("stages a write and sends only its immutable confirmation ID after a second click", async () => {
  mock.onPost("/assistant/agent/chat").reply(201, envelope({
    message: "Review selected action", requires_confirmation: true, confirmation_id: "opaque-id",
  }));
  mock.onPost("/assistant/agent/confirm").reply(201, envelope({ message: "Recorded by Core" }));
  render(<AssistantToolsPanel />);
  await screen.findByRole("option", { name: "Tìm bác sĩ theo chuyên khoa" });
  fireEvent.click(screen.getByRole("button", { name: "Kiểm tra sức khỏe" }));
  fireEvent.change(screen.getByLabelText("Triệu chứng đang gặp"), { target: { value: "Ho nhẹ" } });
  fireEvent.click(screen.getByRole("button", { name: "Ghi nhận triệu chứng" }));
  const confirm = await screen.findByRole("button", { name: "Xác nhận thực hiện thông tin ở trên" });
  expect(mock.history.post).toHaveLength(1);
  fireEvent.click(confirm);
  await screen.findByText("Recorded by Core");
  expect(JSON.parse(mock.history.post[1].data)).toEqual({ confirmation_id: "opaque-id", confirmed: true });
});
