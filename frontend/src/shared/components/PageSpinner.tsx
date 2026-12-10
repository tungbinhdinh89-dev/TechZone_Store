export default function PageSpinner({
  label = "Đang tải trang…",
  fullscreen = false,
  overlay = false,
  heading = false,
}: {
  label?: string
  fullscreen?: boolean
  overlay?: boolean
  heading?: boolean
}) {
  const classes = [
    "tz-page-loader",
    fullscreen ? "tz-page-loader--fullscreen" : "",
    overlay ? "tz-page-loader--overlay" : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div className={classes} role="status" aria-live="polite" aria-busy="true">
      <div className="tz-page-loader-card">
        <span className="tz-spinner" aria-hidden="true" />
        {heading ? (
          <h1 className="tz-page-loader-label">{label}</h1>
        ) : (
          <span className="tz-page-loader-label">{label}</span>
        )}
      </div>
    </div>
  )
}
