import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import MockAdapter from "axios-mock-adapter";
import { apiClient, TokenManager } from "../src/services/config";
import { newsApi } from "../src/services/newsApi";
import { homeApi } from "../src/services/api";
import { Footer } from "../src/components/layout/Footer";
import { NewsDetailPage } from "../src/components/pages/NewsPages";
import { QueryProvider } from "../src/context/QueryProvider";
import { AuthProvider } from "../src/context/AuthContext";
import { AppointmentBookingPage } from "../src/components/appointments/AppointmentBookingPage";
import { doctorApi } from "../src/services/doctorApi";
import { specialistApi } from "../src/services/specialistApi";
import { MediaImage } from "../src/components/ui/MediaImage";
import { planApi } from "../src/services/planApi";
import { DoctorCard } from "../src/components/doctors/DoctorCard";
import { doctorSchema } from "../src/services/models";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
const mock = new MockAdapter(apiClient);
const article = {
  id: "a1",
  slug: "real-news",
  title: "Persisted news",
  excerpt: "Excerpt",
  author: "Editor",
  tags: [],
  publishedAt: "2026-12-06T00:00:00.000Z",
};
const page = (data: unknown[]) => ({
  data,
  pagination: {
    page: 1,
    limit: 10,
    total: data.length,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  },
});
afterEach(() => {
  cleanup();
  mock.reset();
  TokenManager.clearTokens();
  vi.restoreAllMocks();
});

it("M10 homepage consumes persisted public news and propagates service failures", async () => {
  mock.onGet("/doctors").reply(200, { success: true, data: page([]) });
  mock.onGet("/specialists").reply(200, { success: true, data: page([]) });
  mock.onGet("/news").reply(200, { success: true, data: page([article]) });
  expect((await homeApi.getHomeData()).latestNews).toEqual([article]);
  mock.onGet("/news").reply(503);
  await expect(homeApi.getHomeData()).rejects.toThrow();
});

it("M10 public detail validates the contract and sanitizes stored HTML before rendering", async () => {
  mock
    .onGet("/news/a1")
    .reply(200, {
      success: true,
      data: {
        ...article,
        content:
          "<p>Public article body</p><img src=x onerror=alert(1)><script>alert(2)</script>",
      },
    });
  const result = render(
    <QueryProvider>
      <AuthProvider>
        <NewsDetailPage id="a1" />
      </AuthProvider>
    </QueryProvider>,
  );
  await screen.findByText("Public article body");
  expect(result.container.querySelector("script")).toBeNull();
  expect(result.container.querySelector("[onerror]")).toBeNull();
  mock
    .onGet("/news/malformed")
    .reply(200, {
      success: true,
      data: { ...article, publishedAt: "not-a-date" },
    });
  await expect(newsApi.detail("malformed")).rejects.toThrow();
});

it("R03 footer links target available sections and never advertise missing policy routes as links", () => {
  render(<Footer />);
  expect(
    screen.getByRole("link", { name: "Cổng Bệnh Nhân" }).getAttribute("href"),
  ).toBe("/appointments/my");
  expect(
    screen.getByRole("link", { name: "Blog Sức Khỏe" }).getAttribute("href"),
  ).toBe("/news");
  for (const anchor of screen.getAllByRole("link"))
    expect([
      "/about",
      "/services",
      "/doctors",
      "/appointments/book",
      "/appointments/my",
      "/news",
    ]).toContain(anchor.getAttribute("href"));
  expect(
    screen.getByText("Chính Sách Bảo Mật").getAttribute("aria-disabled"),
  ).toBe("true");
});

it("L02 quick booking preserves the requested specialty and requests its real doctors", async () => {
  const specialtyId = "507f1f77bcf86cd799439011";
  vi.spyOn(specialistApi, "getAllSpecialists").mockResolvedValue([]);
  const doctors = vi
    .spyOn(doctorApi, "getDoctorsBySpecialty")
    .mockResolvedValue([]);
  render(
    <QueryProvider>
      <AuthProvider>
        <AppointmentBookingPage initialSpecialtyId={specialtyId} />
      </AuthProvider>
    </QueryProvider>,
  );
  await waitFor(() => expect(doctors).toHaveBeenCalledWith(specialtyId));
});

it("P4 optimizes public stored images without proxying private AI or arbitrary external sources", () => {
  render(
    <>
      <MediaImage
        src="/api/v1/images/507f1f77bcf86cd799439011/file"
        alt="Public"
        width={40}
        height={40}
      />
      <MediaImage
        src="/uploads/private.png"
        alt="Private"
        width={40}
        height={40}
      />
      <MediaImage
        src="https://example.com/photo.jpg"
        alt="External"
        width={40}
        height={40}
      />
      <MediaImage
        src="javascript:alert(1)"
        alt="Invalid"
        width={40}
        height={40}
      />
    </>,
  );
  const publicImage = screen.getByRole("img", { name: "Public" });
  expect(publicImage.getAttribute("src")).toContain("/_next/image?");
  expect(publicImage.getAttribute("width")).toBe("40");
  expect(publicImage.getAttribute("loading")).toBe("lazy");
  expect(screen.getByRole("img", { name: "Private" }).getAttribute("src")).toBe(
    "/uploads/private.png",
  );
  expect(
    screen.getByRole("img", { name: "External" }).getAttribute("src"),
  ).toBe("https://example.com/photo.jpg");
  expect(screen.getByRole("img", { name: "Invalid" }).tagName).toBe("SPAN");
});

it("L02 selecting a doctor stays in the booking wizard and fetches that doctor schedule", async () => {
  const specialtyId = "507f1f77bcf86cd799439011";
  const doctor = doctorSchema.parse({
    id: "doctor-id",
    name: "Booking Doctor",
    specialtyId,
    specialtyName: "Cardiology",
    academicTitle: "Bác sĩ",
    academicDegree: "Bác sĩ Y khoa",
    status: "active",
    createdAt: "2026-12-06T00:00:00.000Z",
    updatedAt: "2026-12-06T00:00:00.000Z",
  });
  vi.spyOn(specialistApi, "getAllSpecialists").mockResolvedValue([]);
  vi.spyOn(doctorApi, "getDoctorsBySpecialty").mockResolvedValue([doctor]);
  const schedule = vi.spyOn(planApi, "getPlansByDoctor").mockResolvedValue([]);
  render(
    <QueryProvider>
      <AuthProvider>
        <AppointmentBookingPage initialSpecialtyId={specialtyId} />
      </AuthProvider>
    </QueryProvider>,
  );
  const choose = await screen.findByRole("button", {
    name: "Chọn bác sĩ Booking Doctor",
  });
  expect(choose.closest("a")).toBeNull();
  fireEvent.click(choose);
  await screen.findByRole("heading", { name: "Cần Đăng Nhập" });
  await waitFor(() => expect(schedule).toHaveBeenCalledWith("doctor-id"));
});

it("doctor directory cards retain their normal detail links", () => {
  render(
    <DoctorCard
      doctor={{
        id: "directory-doctor",
        name: "Directory Doctor",
        specialty: "Cardiology",
      }}
    />,
  );
  expect(screen.getByRole("link").getAttribute("href")).toBe(
    "/doctors/directory-doctor",
  );
});
