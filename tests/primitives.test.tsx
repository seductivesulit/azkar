import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Button, Input, Label, Badge } from "@/components/ui/primitives";
afterEach(cleanup);
describe("AZKAR accessible UI primitives", () => {
  it("renders an accessible action and invokes its handler", () => {
    const click = vi.fn();
    render(<Button onClick={click}>Save assessment</Button>);
    const button = screen.getByRole("button", { name: "Save assessment" });
    expect(button.getAttribute("type")).toBe("button");
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
  });
  it("disables actions when processing", () => {
    const click = vi.fn();
    render(
      <Button disabled onClick={click}>
        Submit
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Submit" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(click).not.toHaveBeenCalled();
  });
  it("associates a label and input and propagates edits", () => {
    const change = vi.fn();
    render(
      <>
        <Label htmlFor="premises">Premises</Label>
        <Input id="premises" onChange={change} />
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Premises" });
    fireEvent.change(input, { target: { value: "Training facility" } });
    expect(change).toHaveBeenCalledOnce();
    expect((input as HTMLInputElement).value).toBe("Training facility");
  });
  it("renders a visible status badge", () => {
    render(<Badge tone="success">Verified</Badge>);
    expect(screen.getByText("Verified").textContent).toBe("Verified");
  });
});
