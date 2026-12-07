// Interactive workflow that walks a reader through the API Access Control
// request-evaluation order. Styled as a vertical mechanical pipeline: each
// check is an icon-bearing tile wired to the next by a thin spine, with a
// monospace step counter for a precise, instrument-panel feel.
// Light mode uses a white outer frame and near-black text; dark mode uses a
// near-black outer frame and white text. Mintlify's dark: utility drives the
// theme swap on every surface. All accents use the MoEngage blue tokens
// (#2E69FF, #6691FF, #2554CC) declared in docs.json.
export const RequestEvaluator = () => {
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(null);

  // Inline SVG icons keep the component self-contained — no font dependency.
  const iconProps = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  const PowerIcon = () => (
    <svg {...iconProps}>
      <path d="M12 2v10" />
      <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
    </svg>
  );
  const ToggleIcon = () => (
    <svg {...iconProps}>
      <rect x="2" y="6" width="20" height="12" rx="6" />
      <circle cx="16" cy="12" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
  const ShieldIcon = () => (
    <svg {...iconProps}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
  const KeyIcon = () => (
    <svg {...iconProps}>
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="M21 2l-9.6 9.6" />
      <path d="M15.5 7.5l3 3" />
    </svg>
  );
  const LinkIcon = () => (
    <svg {...iconProps}>
      <path d="M9 17H7a5 5 0 0 1 0-10h2" />
      <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
  const CheckIcon = () => (
    <svg {...iconProps}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
  const AlertIcon = () => (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );

  const steps = [
    {
      Icon: PowerIcon,
      q: "Is traffic not paused?",
      no: {
        code: "403 ER052",
        hint: "All API traffic is paused. Resume traffic from the Control Center tab.",
        href: "#tabs-in-api-access-control",
        hrefLabel: "Open the Control Center tab",
      },
    },
    {
      Icon: ToggleIcon,
      q: "Is the API enabled on the Control Center tab?",
      no: {
        code: "403 ER053",
        hint: "The API is disabled for the workspace. Re-enable the API on the Control Center tab.",
        href: "#tabs-in-api-access-control",
        hrefLabel: "Open the Control Center tab",
      },
    },
    {
      Icon: ShieldIcon,
      q: "Is the source IP allowed by a workspace, API, or key allowlist rule?",
      no: {
        code: "403 ER054",
        hint: "The source IP is not on any active allowlist rule. Add the source to a rule on the IP Allowlist tab.",
        href: "#tabs-in-api-access-control",
        hrefLabel: "Open the IP Allowlist tab",
      },
    },
    {
      Icon: KeyIcon,
      q: "Is the API key valid and active?",
      no: {
        code: "401 ER006 / ER002",
        hint: "The key is unknown (ER006) or the credentials are invalid (ER002). Rotate or reissue a key on the API Keys tab.",
        href: "#tabs-in-api-access-control",
        hrefLabel: "Open the API Keys tab",
      },
    },
    {
      Icon: LinkIcon,
      q: "Is the API attached to the key on the API Keys tab?",
      no: {
        code: "403 ER007",
        hint: "The key is not scoped to this API. Attach the API to the key, or use a different key.",
        href: "#tabs-in-api-access-control",
        hrefLabel: "Open the API Keys tab",
      },
    },
  ];

  const BLUE = "#2E69FF";
  const BLUE_DARK = "#2554CC";
  const RED = "#dc2626";

  const total = steps.length;
  const accepted = !failed && step >= total;
  const activeIndex = failed ? failed.index : accepted ? total - 1 : step;

  const reset = () => {
    setStep(0);
    setFailed(null);
  };

  const Sticker = ({ state, Icon, step: n }) => {
    let bg = "transparent";
    let fg = "#64748b";
    let border = "2px solid rgba(148, 163, 184, 0.45)";
    if (state === "solved") {
      bg = BLUE;
      fg = "#ffffff";
      border = `2px solid ${BLUE_DARK}`;
    } else if (state === "failed") {
      bg = RED;
      fg = "#ffffff";
      border = "2px solid #991b1b";
    } else if (state === "active") {
      bg = "rgba(46, 105, 255, 0.12)";
      fg = BLUE_DARK;
      border = `2px solid ${BLUE}`;
    }
    const Glyph =
      state === "solved" ? CheckIcon : state === "failed" ? AlertIcon : Icon;
    return (
      <div style={{ position: "relative", flexShrink: 0 }}>
        <div
          className="flex items-center justify-center rounded-md"
          style={{
            width: 56,
            height: 56,
            background: bg,
            color: fg,
            border,
            boxShadow:
              state === "solved" || state === "failed"
                ? "inset 0 -3px 0 rgba(0,0,0,0.2), inset 0 2px 0 rgba(255,255,255,0.22)"
                : "inset 0 -2px 0 rgba(15, 23, 42, 0.08)",
          }}
        >
          <Glyph />
        </div>
        <div
          className="absolute rounded-sm font-mono text-[10px] font-bold"
          style={{
            top: -6,
            right: -6,
            padding: "1px 5px",
            background: state === "pending" ? "#e2e8f0" : BLUE_DARK,
            color: state === "pending" ? "#334155" : "#ffffff",
            letterSpacing: "0.05em",
          }}
        >
          {String(n).padStart(2, "0")}
        </div>
      </div>
    );
  };

  const Tile = ({ idx, isLast }) => {
    const stepNum = idx + 1;
    let state = "pending";
    if (failed && idx === failed.index) state = "failed";
    else if (idx < activeIndex || accepted) state = "solved";
    else if (idx === activeIndex && !accepted && !failed) state = "active";

    const isActive = idx === activeIndex && !accepted;
    const spineColor =
      state === "solved" || accepted
        ? BLUE
        : state === "failed"
        ? RED
        : "rgba(148, 163, 184, 0.45)";

    return (
      <div className="relative flex items-start gap-4">
        <div className="relative flex flex-col items-center">
          <Sticker state={state} Icon={steps[idx].Icon} step={stepNum} />
          {!isLast && (
            <div
              aria-hidden="true"
              style={{
                width: 2,
                flex: 1,
                marginTop: 4,
                marginBottom: 4,
                minHeight: 20,
                background: spineColor,
                borderRadius: 1,
              }}
            />
          )}
        </div>

        <div className="flex-1 pb-4 pt-1">
          <div
            className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400"
          >
            Check {stepNum} / {total}
          </div>
          <div className="mt-1 text-sm font-semibold text-black dark:text-white">
            {steps[idx].q}
          </div>

          {isActive && !failed && !accepted && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center rounded-md px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2"
                style={{ backgroundColor: BLUE }}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setFailed({ index: idx, ...steps[idx].no })}
                className="inline-flex items-center rounded-md border px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-offset-2 border-black text-black dark:border-white dark:text-white dark:hover:bg-slate-800"
              >
                No
              </button>
            </div>
          )}

          {failed && idx === failed.index && (
            <div
              className="mt-3 flex flex-col gap-2 rounded-lg border p-3"
              style={{ borderColor: RED, background: "rgba(220, 38, 38, 0.06)" }}
            >
              <div
                className="font-mono text-[11px] font-semibold uppercase tracking-widest"
                style={{ color: RED }}
              >
                Response
              </div>
              <div className="font-mono text-base font-semibold text-black dark:text-white">
                {failed.code}
              </div>
              <div className="text-sm text-slate-700 dark:text-slate-200">
                {failed.hint}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-4">
                <a
                  href={failed.href}
                  className="text-sm font-semibold underline underline-offset-2"
                  style={{ color: BLUE_DARK }}
                >
                  {failed.hrefLabel}
                </a>
                <button
                  type="button"
                  onClick={reset}
                  className="text-sm font-semibold text-black underline underline-offset-2 dark:text-white"
                >
                  Start over
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="my-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-5"
      style={{ maxWidth: 560 }}
    >
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-700">
        <div className="flex items-center gap-2 text-sm font-semibold text-black dark:text-white">
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke={BLUE}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
          Request evaluation workflow
        </div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-300">
          {accepted
            ? "PASSED"
            : failed
            ? `BLOCKED · ${failed.index + 1}/${total}`
            : `STEP ${activeIndex + 1}/${total}`}
        </div>
      </div>

      <div className="flex flex-col">
        {steps.map((_, idx) => (
          <Tile key={idx} idx={idx} isLast={idx === steps.length - 1} />
        ))}
      </div>

      {accepted && (
        <div
          className="mt-2 flex flex-col gap-2 rounded-lg border p-3"
          style={{ borderColor: BLUE, background: "rgba(46, 105, 255, 0.08)" }}
        >
          <div
            className="font-mono text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: BLUE_DARK }}
          >
            Result
          </div>
          <div className="text-base font-semibold text-black dark:text-white">
            Request accepted
          </div>
          <div className="text-sm text-slate-700 dark:text-slate-200">
            MoEngage routes the request to the target API and returns the API's own response.
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-1 self-start text-sm font-semibold text-black underline underline-offset-2 dark:text-white"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
};
