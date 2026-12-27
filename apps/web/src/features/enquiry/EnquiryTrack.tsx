const steps = ["Your brief", "Review", "Confirmation"];

/** Where someone is in the three steps of an enquiry. */
export function EnquiryTrack({ at }: { at: 0 | 1 | 2 }) {
  return (
    <ol className="enquiry-track" aria-label="Progress">
      {steps.map((step, index) => (
        <li key={step} aria-current={index === at ? "step" : undefined} data-done={index < at || undefined}>{step}</li>
      ))}
    </ol>
  );
}
