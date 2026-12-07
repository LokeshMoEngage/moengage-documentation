// Client-side CIDR → IP range calculator used on the IP Allowlist tab of the
// API Access Control page. Accepts either an IPv4 or an IPv6 CIDR block (or
// a plain address, treated as /32 for IPv4 or /128 for IPv6) and reports the
// first and last address the rule matches, the total address count, the
// network/broadcast split for IPv4 readers who want it, and the subnet mask
// or prefix length.
//
// Styling matches the request-evaluation workflow component.
export const CidrRangeCalculator = () => {
  const [input, setInput] = useState("198.51.100.0/24");

  const BLUE = "#2E69FF";
  const BLUE_DARK = "#2554CC";
  const RED = "#dc2626";
  const AMBER = "#b45309";

  const EXAMPLES = [
    "203.0.113.10/32",
    "198.51.100.0/24",
    "10.0.0.0/8",
    "2001:db8::/32",
    "2001:db8::1/128",
  ];

  // ---------- IPv4 ----------
  const parseV4 = (ipStr, prefixStr) => {
    const octets = ipStr.split(".");
    if (octets.length !== 4) {
      return { error: "Enter a valid IPv4 or IPv6 address." };
    }
    const nums = [];
    for (const oct of octets) {
      if (!/^\d{1,3}$/.test(oct)) {
        return { error: "Each IPv4 octet must be a number between 0 and 255." };
      }
      if (oct.length > 1 && oct[0] === "0") {
        return {
          error:
            "Remove the leading zero from each IPv4 octet. For example, write 1.2.3.4, not 01.2.3.4.",
        };
      }
      const n = parseInt(oct, 10);
      if (n < 0 || n > 255) {
        return { error: "Each IPv4 octet must be a number between 0 and 255." };
      }
      nums.push(n);
    }

    if (!/^\d{1,2}$/.test(prefixStr)) {
      return { error: "The IPv4 prefix length must be a number between 1 and 32." };
    }
    const prefix = parseInt(prefixStr, 10);
    if (prefix === 0) {
      return { error: "/0 is not accepted by the IP Allowlist form. Use a prefix between 1 and 32 for IPv4." };
    }
    if (prefix < 1 || prefix > 32) {
      return { error: "The IPv4 prefix length must be between 1 and 32." };
    }

    const ipInt =
      ((nums[0] << 24) >>> 0) +
      ((nums[1] << 16) >>> 0) +
      ((nums[2] << 8) >>> 0) +
      nums[3];
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const count = 1n << BigInt(32 - prefix);

    const toDotted = (n) =>
      [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff].join(".");

    let firstUsable;
    let lastUsable;
    if (prefix >= 31) {
      firstUsable = toDotted(network);
      lastUsable = toDotted(broadcast);
    } else {
      firstUsable = toDotted(network + 1);
      lastUsable = toDotted(broadcast - 1);
    }

    const hostBitsDropped = ipInt !== network;

    return {
      version: 4,
      prefix,
      firstMatch: toDotted(network),
      lastMatch: toDotted(broadcast),
      network: toDotted(network),
      broadcast: toDotted(broadcast),
      firstUsable,
      lastUsable,
      count: count.toLocaleString("en-US"),
      countExponent: null,
      netmask: toDotted(mask),
      normalized: hostBitsDropped ? `${toDotted(network)}/${prefix}` : null,
    };
  };

  // ---------- IPv6 ----------
  const expandV6 = (ipStr) => {
    if (ipStr.includes("%")) return null; // Zone IDs are not accepted
    if (ipStr.indexOf(":::") !== -1) return null;

    const doubleColonCount = (ipStr.match(/::/g) || []).length;
    if (doubleColonCount > 1) return null;

    // Handle IPv4-mapped IPv6 like ::ffff:1.2.3.4. If the last group is dotted,
    // convert it to two 16-bit hex groups so the rest of the parser sees
    // a normal eight-group IPv6 address.
    let working = ipStr;
    if (working.includes(".")) {
      const lastColon = working.lastIndexOf(":");
      if (lastColon === -1) return null;
      const dotted = working.slice(lastColon + 1);
      const octets = dotted.split(".");
      if (octets.length !== 4) return null;
      const nums = [];
      for (const oct of octets) {
        if (!/^\d{1,3}$/.test(oct)) return null;
        if (oct.length > 1 && oct[0] === "0") return null;
        const n = parseInt(oct, 10);
        if (n < 0 || n > 255) return null;
        nums.push(n);
      }
      const hi = ((nums[0] << 8) | nums[1]).toString(16);
      const lo = ((nums[2] << 8) | nums[3]).toString(16);
      working = working.slice(0, lastColon) + ":" + hi + ":" + lo;
    }

    let groups;
    if (working.includes("::")) {
      const [head, tail] = working.split("::");
      const headGroups = head === "" ? [] : head.split(":");
      const tailGroups = tail === "" ? [] : tail.split(":");
      const missing = 8 - headGroups.length - tailGroups.length;
      if (missing < 0) return null;
      groups = [...headGroups, ...Array(missing).fill("0"), ...tailGroups];
    } else {
      groups = working.split(":");
    }

    if (groups.length !== 8) return null;

    const parts = [];
    for (const g of groups) {
      if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
      parts.push(parseInt(g, 16));
    }
    return parts;
  };

  const compressV6 = (parts) => {
    const hex = parts.map((n) => n.toString(16));
    let bestStart = -1;
    let bestLen = 0;
    let curStart = -1;
    let curLen = 0;
    for (let i = 0; i < hex.length; i++) {
      if (hex[i] === "0") {
        if (curStart === -1) curStart = i;
        curLen++;
        if (curLen > bestLen) {
          bestLen = curLen;
          bestStart = curStart;
        }
      } else {
        curStart = -1;
        curLen = 0;
      }
    }
    if (bestLen < 2) return hex.join(":");
    const before = hex.slice(0, bestStart).join(":");
    const after = hex.slice(bestStart + bestLen).join(":");
    return `${before}::${after}`;
  };

  const partsToBigInt = (parts) => {
    let n = 0n;
    for (const p of parts) {
      n = (n << 16n) + BigInt(p);
    }
    return n;
  };

  const bigIntToParts = (n) => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      out.unshift(Number(n & 0xffffn));
      n >>= 16n;
    }
    return out;
  };

  // Detect the IPv4-mapped IPv6 prefix (::ffff:a.b.c.d or 0:0:0:0:0:ffff:…)
  const isMappedParts = (parts) =>
    parts[0] === 0 &&
    parts[1] === 0 &&
    parts[2] === 0 &&
    parts[3] === 0 &&
    parts[4] === 0 &&
    parts[5] === 0xffff;

  const mappedDotted = (parts) => {
    const a = (parts[6] >> 8) & 0xff;
    const b = parts[6] & 0xff;
    const c = (parts[7] >> 8) & 0xff;
    const d = parts[7] & 0xff;
    return `${a}.${b}.${c}.${d}`;
  };

  const parseV6 = (ipStr, prefixStr) => {
    const parts = expandV6(ipStr);
    if (!parts) return { error: "Enter a valid IPv4 or IPv6 address." };

    if (!/^\d{1,3}$/.test(prefixStr)) {
      return { error: "The IPv6 prefix length must be a number between 1 and 128." };
    }
    const prefix = parseInt(prefixStr, 10);
    if (prefix === 0) {
      return { error: "/0 is not accepted by the IP Allowlist form. Use a prefix between 1 and 128 for IPv6." };
    }
    if (prefix < 1 || prefix > 128) {
      return { error: "The IPv6 prefix length must be between 1 and 128." };
    }

    const ipInt = partsToBigInt(parts);
    const mask =
      prefix === 0
        ? 0n
        : ((1n << BigInt(prefix)) - 1n) << BigInt(128 - prefix);
    const network = ipInt & mask;
    const last = network | ((1n << BigInt(128 - prefix)) - 1n);
    const countExp = 128 - prefix;
    const count = 1n << BigInt(countExp);

    const hostBitsDropped = ipInt !== network;
    const networkParts = bigIntToParts(network);
    const lastParts = bigIntToParts(last);

    // When the block sits entirely inside ::ffff:0:0/96, show the dotted
    // form so a reader recognizes the embedded IPv4. This only applies when
    // the IPv4-mapped prefix is preserved by the mask, that is, prefix >= 96.
    const mapped = prefix >= 96 && isMappedParts(networkParts) && isMappedParts(lastParts);
    const networkStr = mapped
      ? `::ffff:${mappedDotted(networkParts)}`
      : compressV6(networkParts);
    const lastStr = mapped
      ? `::ffff:${mappedDotted(lastParts)}`
      : compressV6(lastParts);
    const mappedIpv4 = mapped
      ? `${mappedDotted(networkParts)}/${prefix - 96} — ${mappedDotted(networkParts)} to ${mappedDotted(lastParts)}`
      : null;

    return {
      version: 6,
      prefix,
      firstMatch: networkStr,
      lastMatch: lastStr,
      network: networkStr,
      firstUsable: networkStr,
      lastUsable: lastStr,
      count: count.toLocaleString("en-US"),
      countExponent: countExp,
      netmask: `/${prefix}`,
      normalized: hostBitsDropped ? `${networkStr}/${prefix}` : null,
      mappedIpv4,
    };
  };

  // ---------- dispatch ----------
  const parse = (raw) => {
    const trimmed = (raw || "").trim();
    if (!trimmed) return { error: "Enter an IPv4 or IPv6 address or CIDR block." };

    // Catch common multi-entry pastes: commas, newlines, tabs, internal
    // whitespace between tokens, or more than one slash. A browser input
    // may flatten a pasted newline to a space, so the whitespace check runs
    // in addition to the explicit newline check.
    if (
      trimmed.includes(",") ||
      trimmed.includes("\n") ||
      trimmed.includes("\t") ||
      /\s/.test(trimmed) ||
      (trimmed.match(/\//g) || []).length > 1
    ) {
      return { error: "Enter one CIDR block at a time." };
    }

    const slashParts = trimmed.split("/");

    const ipStr = slashParts[0];
    const isV6 = ipStr.includes(":");
    const prefixStr =
      slashParts.length === 2 ? slashParts[1] : isV6 ? "128" : "32";

    return isV6 ? parseV6(ipStr, prefixStr) : parseV4(ipStr, prefixStr);
  };

  const result = parse(input);

  // Scope warning: very broad blocks. /0 is rejected outright above.
  let scopeWarning = null;
  if (!result.error) {
    if (result.version === 4 && result.prefix <= 8) {
      scopeWarning = `This is a very large block (${result.count} addresses). Review it carefully before adding it to a rule.`;
    } else if (result.version === 6 && result.prefix <= 16) {
      scopeWarning = `This is a very large IPv6 block. Review it carefully before adding it to a rule.`;
    }
  }

  const Row = ({ label, value, mono = true, accent = false }) => (
    <div
      className="flex items-start justify-between gap-4 border-b border-slate-200 py-2 last:border-b-0 dark:border-slate-700"
      style={{ minHeight: 36 }}
    >
      <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div
        className={
          mono
            ? "text-right font-mono text-sm font-semibold break-all"
            : "text-right text-sm font-semibold"
        }
        style={{ color: accent ? BLUE_DARK : undefined }}
      >
        {value}
      </div>
    </div>
  );

  const errorId = "cidr-error";
  const warningId = "cidr-warning";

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
            <rect x="2" y="2" width="20" height="20" rx="2" />
            <path d="M6 12h12" />
            <path d="M12 6v12" />
          </svg>
          CIDR to IP range converter
        </div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-300">
          IPV4 / IPV6
        </div>
      </div>

      <label
        className="mb-2 block font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400"
        htmlFor="cidr-input"
      >
        CIDR block
      </label>
      <input
        id="cidr-input"
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="e.g. 198.51.100.0/24 or 2001:db8::/32"
        spellCheck={false}
        autoComplete="off"
        aria-invalid={result.error ? "true" : "false"}
        aria-describedby={result.error ? errorId : scopeWarning ? warningId : undefined}
        className="w-full rounded-md border bg-white px-3 py-2 font-mono text-sm text-black outline-none transition focus:ring-2 focus:ring-offset-0 dark:bg-slate-950 dark:text-white"
        style={{
          borderColor: result.error ? RED : "rgba(148, 163, 184, 0.6)",
        }}
      />

      <div className="mt-2 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setInput(ex)}
            className="rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide transition hover:bg-slate-100 border-slate-300 text-slate-700 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {ex}
          </button>
        ))}
      </div>

      <div aria-live="polite" role="status">
        {result.error ? (
          <div
            id={errorId}
            className="mt-4 rounded-lg border p-3 text-sm"
            style={{ borderColor: RED, background: "rgba(220, 38, 38, 0.06)", color: RED }}
          >
            {result.error}
          </div>
        ) : (
          <>
            {result.normalized && (
              <div
                className="mt-4 rounded-lg border p-3 text-sm"
                style={{ borderColor: AMBER, background: "rgba(180, 83, 9, 0.08)", color: AMBER }}
              >
                Host bits were dropped. Normalized to <strong>{result.normalized}</strong>.
              </div>
            )}
            {scopeWarning && (
              <div
                id={warningId}
                className="mt-4 rounded-lg border p-3 text-sm"
                style={{ borderColor: AMBER, background: "rgba(180, 83, 9, 0.08)", color: AMBER }}
              >
                {scopeWarning}
              </div>
            )}
          </>
        )}
      </div>

      {!result.error && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
          <Row label="Version" value={`IPv${result.version}`} accent />
          <Row label="Prefix" value={`/${result.prefix}`} accent />
          <Row label="Rule matches from" value={result.firstMatch} accent />
          <Row label="Rule matches to" value={result.lastMatch} accent />
          <Row
            label="Total addresses"
            value={
              result.countExponent !== null && result.countExponent >= 32
                ? `2^${result.countExponent} (${result.count})`
                : result.count
            }
          />
          <Row
            label={result.version === 4 ? "Subnet mask" : "Prefix length"}
            value={result.netmask}
          />
          {result.version === 4 && (
            <>
              <Row label="Network address" value={result.network} />
              <Row label="Broadcast address" value={result.broadcast} />
            </>
          )}
          {result.version === 6 && result.mappedIpv4 && (
            <Row label="Equivalent IPv4" value={result.mappedIpv4} accent />
          )}
        </div>
      )}

      <div className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        Calculations run entirely in your browser. For an IP allowlist rule,
        every address between <strong>Rule matches from</strong> and{" "}
        <strong>Rule matches to</strong> is accepted, including the network
        and broadcast addresses shown separately for IPv4. IPv6 has no
        broadcast address. The IP Allowlist form accepts prefixes{" "}
        <strong>IPv4 /1–/32</strong> and <strong>IPv6 /1–/128</strong>.

        <br /><br />

        The IP Allowlist form saves the entry you type without rewriting it,
        while this calculator always shows the normalized form. For an
        IPv4-mapped IPv6 CIDR such as <code>::ffff:1.2.3.4/120</code>, the
        normalized form is <code>::ffff:1.2.3.0/120</code>, equivalent to the
        IPv4 range <code>1.2.3.0/24</code>. Requests arriving from an
        IPv4-mapped IPv6 address are evaluated as the embedded IPv4 address
        when rules are checked; how an IPv4-mapped CIDR rule matches
        subsequent IPv4 requests is a gateway-level detail — confirm with
        MoEngage support if a rule has to cover both forms.
      </div>
    </div>
  );
};
