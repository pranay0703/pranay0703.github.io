// The Home link uses the same six-unit pixel grid as the GitHub profile.
export function Avatar() {
  return (
    <svg viewBox="0 0 12 12" className="avatar" aria-hidden="true">
      <rect width="12" height="12" rx="2.5" fill="#efefef" />
      <path fill="#d1a661" d="M1 5h2v2h2V5h2v2h2V5h2v4H9v2H3V9H1zm4 2v2h2V7z" fillRule="evenodd" />
    </svg>
  );
}
