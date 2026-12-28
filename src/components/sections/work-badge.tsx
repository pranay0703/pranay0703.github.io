const words = ["#Open", "To", "Work"];

export function WorkBadge() {
  return (
    <span className="work-type" role="img" aria-label="Open to work">
      {words.map(word => (
        <span key={word} data-word={word}>{word}</span>
      ))}
    </span>
  );
}
