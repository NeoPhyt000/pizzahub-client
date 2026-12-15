export default function PaymentBox({ icon, title, text, children }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-ink bg-card p-8 text-center shadow-hard">
        {icon}
        <h1 className="section-title !text-3xl">{title}</h1>
        <p className="text-muted-foreground">{text}</p>
        <div className="mt-2 flex w-full flex-wrap justify-center gap-3">{children}</div>
      </div>
    </div>
  );
}
