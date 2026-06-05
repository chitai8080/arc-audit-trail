import { type FormEvent, useState } from "react";
import { categories, type LogCategory } from "../lib/contract";

type LogFormProps = {
  disabled: boolean;
  isSubmitting: boolean;
  onSubmit: (payload: { category: string; message: string }) => Promise<void>;
};

const quickWorkflowMessages = ["Login", "Create Order", "Approve Order", "Payment", "Complete"];

export function LogForm({ disabled, isSubmitting, onSubmit }: LogFormProps) {
  const [category, setCategory] = useState<LogCategory>("WORKFLOW");
  const [message, setMessage] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedCategory = category.trim();
    const normalizedMessage = message.trim();

    if (!normalizedCategory || !normalizedMessage) {
      setValidationError("Category and message are required.");
      return;
    }

    setValidationError(null);
    await onSubmit({ category: normalizedCategory, message: normalizedMessage });
    setMessage("");
  }

  return (
    <section className="card">
      <h2>Create Log</h2>
      <p className="hint">Events are emitted on-chain by the contract without storing history in storage.</p>

      <form className="log-form" onSubmit={handleSubmit}>
        <label htmlFor="category">Category</label>
        <select
          id="category"
          value={category}
          onChange={(event) => setCategory(event.target.value as LogCategory)}
          disabled={disabled || isSubmitting}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label htmlFor="message">Message</label>
        <input
          id="message"
          type="text"
          placeholder="Enter event message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={200}
          disabled={disabled || isSubmitting}
        />

        {validationError ? <p className="status error">{validationError}</p> : null}

        <button type="submit" className="button primary" disabled={disabled || isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Log"}
        </button>
      </form>

      <div className="workflow-shortcuts">
        <p className="hint">Demo flow shortcuts:</p>
        <div className="shortcut-list">
          {quickWorkflowMessages.map((item) => (
            <button
              key={item}
              type="button"
              className="button soft"
              disabled={disabled || isSubmitting}
              onClick={() => {
                setCategory("WORKFLOW");
                setMessage(item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
