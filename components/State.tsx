type StateProps = {
  title: string;
  children: React.ReactNode;
  tone?: "default" | "error";
};

export function State({ title, children, tone = "default" }: StateProps) {
  return (
    <div className={tone === "error" ? "state error" : "state"}>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}
