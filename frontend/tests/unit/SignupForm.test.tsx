import { fireEvent, render, screen } from "@testing-library/react";
import { getSession, signIn } from "next-auth/react";
import { SignupForm } from "@/components/SignupForm";

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
  getSession: jest.fn(),
}));

const reply = (status: number, body: unknown) => ({
  ok: status < 400,
  status,
  json: async () => body,
});
const fetchMock = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = fetchMock;
  render(<SignupForm />);
});

function submit(username: string, password: string, confirm = password) {
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: username } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
  fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: confirm } });
  fireEvent.click(screen.getByRole("button", { name: "Sign up" }));
}

test("suggests the registration number as the username", () => {
  expect(screen.getByLabelText("Username")).toHaveAccessibleDescription(/registration number/);
});

test("mistakes are shown without calling the API", () => {
  submit(" ", "short", "other");

  expect(screen.getByText("Enter a username.")).toBeInTheDocument();
  expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
  expect(screen.getByText("The passwords do not match.")).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
});

test("a taken username shows the API's message and does not log in", async () => {
  const message = "This username is already taken. Please choose another one.";
  fetchMock.mockResolvedValue(reply(409, { error: { code: "USERNAME_TAKEN", message } }));
  submit("student1", "quiet-table-9");

  expect(await screen.findByRole("alert")).toHaveTextContent(message);
  expect(signIn).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Sign up" })).toBeEnabled();
});

test("a new account is logged in; if that fails, the student is told to log in", async () => {
  fetchMock.mockResolvedValue(reply(201, { data: {} }));
  (signIn as jest.Mock).mockResolvedValue({ ok: false });
  submit(" FA23-BCS-101 ", "quiet-table-9");

  expect(await screen.findByRole("alert")).toHaveTextContent("Your account was created.");
  const account = { username: "FA23-BCS-101", password: "quiet-table-9" };
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(account);
  expect(signIn).toHaveBeenCalledWith("credentials", { redirect: false, ...account });
  expect(getSession).not.toHaveBeenCalled();
});
