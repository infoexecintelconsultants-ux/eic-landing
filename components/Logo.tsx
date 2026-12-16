// The client's logo, drawn from public/logo.svg; colours are set by .logo in public/site.css.
export default function Logo({ mark = false }: { mark?: boolean }) {
  return mark ? (
    <svg className="logo logo--mark" viewBox="0 0 858 853" aria-hidden="true"><use href="/logo.svg#mark" /></svg>
  ) : (
    <svg className="logo" viewBox="0 0 2245 853" role="img" aria-label="EIC, Executive Intelligence Consultants"><use href="/logo.svg#lockup" /></svg>
  );
}
