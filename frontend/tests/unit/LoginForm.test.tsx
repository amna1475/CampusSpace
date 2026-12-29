import { fireEvent, render, screen } from "@testing-library/react";
import { getSession, signIn } from "next-auth/react";
import { LoginForm } from "@/components/LoginForm";

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
  getSession: jest.fn(),
}));
const signInMock = signIn as unknown as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  render(<LoginForm />);
});

function submit(username: string, password: string) {
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: username } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
}

test("empty fields show errors and send nothing", () => {
  submit(" ", "");

  expect(screen.getByText("Enter your username.")).toBeInTheDocument();
  expect(screen.getByText("Enter your password.")).toBeInTheDocument();
  expect(signInMock).not.toHaveBeenCalled();
});

test("shows a loading state, then an error for invalid credentials", async () => {
  signInMock.mockResolvedValue({ ok: false, error: "CredentialsSignin" });
  submit("student1", "wrong");

  expect(screen.getByRole("button", { name: "Logging in…" })).toBeDisabled();
  expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect username or password.");
  expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
});

test("an accepted login without a session is tried once more, then shows an error", async () => {
  signInMock.mockResolvedValue({ ok: true });
  (getSession as jest.Mock).mockResolvedValue(null);
  submit("student1", "pass1234");

  expect(await screen.findByRole("alert")).toHaveTextContent("Login could not be completed.");
  expect(signInMock).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
});
