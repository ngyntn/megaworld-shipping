import "./empty-state.css";

/** Centred "nothing to show" message. It takes the free height of a flex column parent. */
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="ui-empty" role="status">
      <p>{message}</p>
    </div>
  );
}
