import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/Footer";

test("footer shows the student name and registration number", () => {
  render(<Footer />);

  expect(screen.getByRole("contentinfo")).toHaveTextContent("Amna Bibi | FA23-BCS-016");
});
