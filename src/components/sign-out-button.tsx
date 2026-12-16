/** A plain form, so it works without JavaScript. */
export function SignOutButton() {
  return (
    <form action="/auth/sign-out" method="post">
      <button type="submit" className="btn btn-secondary">
        Sign out
      </button>
    </form>
  );
}
