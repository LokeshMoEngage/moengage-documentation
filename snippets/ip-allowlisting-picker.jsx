// Interactive picker for the "Choose Your Method" section of the IP whitelisting
// page (user-guide/settings/account/security/ip-whitelisting-in-moengage.mdx).
// The reader selects a platform and, when the platform has more than one setup,
// a plan or setup. A result card shows the restriction method, its effect on
// other users, what the reader needs, a short summary, and one link to the
// section of the partner guide for that setup.
//
// KEEP IN SYNC: the "View All Methods" table on the hub page holds the same
// facts as OPTIONS below. When you change a method, effect, or link in one,
// change the other. Link anchors are not checked by `mint broken-links`, so
// click each result link after editing.
export const IpAllowlistingPicker = () => {
  const BLUE = "#2E69FF";
  const DW = "/partner-guide/data-and-analytics/data-warehouses/";
  const CS = "/partner-guide/data-and-analytics/cloud-storage/";

  const OPTIONS = [
    {
      id: "databricks",
      label: "Databricks",
      setups: [
        {
          label: "AWS Enterprise, Azure Premium, or Google Cloud Enterprise",
          method: "Context-based ingress rule for the MoEngage identity",
          blocks: "No, if MoEngage uses a dedicated service principal or a user that only MoEngage uses.",
          requires: "Account admin in the Databricks account console.",
          steps: [
            "Edit the network policy your workspace already uses, or create one, and set ingress to restrict access based on request context.",
            "Add allow rules for every access type your users need.",
            "Add a deny rule on the API access type for the MoEngage identity, with the source NOT IN the MoEngage IPs.",
            "Run in dry run mode, check the denial logs, and then enforce the policy.",
          ],
          guide: { label: "Databricks: Enable IP Whitelisting", href: DW + "databricks#restrict-the-moengage-identity-with-context-based-ingress" },
        },
        {
          label: "Google Cloud Premium",
          method: "Workspace IP access list",
          blocks: "Yes. Everyone must connect from an allowed IP address.",
          requires: "Workspace admin, and the Databricks CLI or REST API. The console doesn't support this.",
          steps: [
            "Create an IP access list that allows the MoEngage IPs for your data center.",
            "Add your own IP ranges to the same list, because the list blocks everyone who isn't on it.",
            "Enable the list and run a MoEngage import or export to confirm the connection works.",
          ],
          guide: { label: "Databricks: Restrict the Workspace with an IP Access List", href: DW + "databricks#restrict-the-workspace-with-an-ip-access-list" },
        },
        {
          label: "AWS Premium, Free Edition, or Community Edition",
          unavailable: true,
          method: "IP restriction isn't available for this plan.",
          blocks: "Not applicable.",
          requires: "",
          steps: ["Rotate your client secret or personal access token (PAT) regularly instead."],
          guide: { label: "Databricks: Token and Secret Management", href: DW + "databricks#part-c-token-and-secret-management" },
        },
      ],
    },
    {
      id: "snowflake",
      label: "Snowflake",
      setups: [
        {
          label: "Any edition",
          method: "Network policy attached to the MoEngage user",
          blocks: "No.",
          requires: "The SECURITYADMIN role, or a role that owns the MoEngage user and can create network rules and policies.",
          steps: [
            "Create a network rule that lists the MoEngage IPs for your data center.",
            "Create a network policy that allows the rule.",
            "Attach the policy to the MoEngage user with ALTER USER. Don't activate it for the whole account.",
          ],
          guide: { label: "Snowflake: Enable IP Whitelisting", href: DW + "snowflake#enable-ip-whitelisting" },
        },
      ],
    },
    {
      id: "bigquery",
      label: "Google BigQuery",
      setups: [
        {
          label: "Project inside a Google Cloud organization",
          method: "VPC Service Controls perimeter",
          blocks: "No, if you add the ingress rules for your users and service accounts.",
          requires: "Access Context Manager Admin at the organization level. Not supported on BigQuery Standard edition.",
          steps: [
            "Create an access level with the MoEngage IPs for your data center.",
            "Create a perimeter in dry run mode that restricts the BigQuery API, and add ingress rules for MoEngage and your own users.",
            "Check Cloud Logging for blocked requests, and then enforce the perimeter.",
            "If you turn on Enable GCS for faster segmentation and exports, add the Cloud Storage API to the perimeter too.",
          ],
          guide: { label: "BigQuery: Enable IP Whitelisting", href: DW + "google-bigquery#step-2-enable-ip-whitelisting" },
        },
        {
          label: "Standalone project with no organization",
          unavailable: true,
          method: "IP restriction isn't available for standalone projects.",
          blocks: "Not applicable.",
          requires: "",
          steps: ["Give the MoEngage service account access to the MoEngage dataset only, and rotate its key regularly."],
          guide: { label: "BigQuery: Enable IP Whitelisting", href: DW + "google-bigquery#step-2-enable-ip-whitelisting" },
        },
      ],
    },
    {
      id: "redshift",
      label: "Amazon Redshift",
      setups: [
        {
          label: "Publicly accessible cluster",
          method: "Security group inbound rule for each MoEngage IP",
          blocks: "No.",
          requires: "Permission to create or edit security groups and attach them to your cluster.",
          steps: [
            "Create or edit a security group with an inbound rule for each MoEngage IP for your data center.",
            "Attach the security group to your Redshift cluster.",
          ],
          guide: { label: "Redshift: Allow MoEngage IPs to Access Your Cluster", href: DW + "amazon-redshift#step-3-allow-moengage-ips-to-access-your-cluster" },
        },
      ],
    },
    {
      id: "s3",
      label: "Amazon S3",
      setupPrompt: "2. Select your authentication method",
      setups: [
        {
          label: "Cross account role",
          method: "Deny policy on the cross account role",
          blocks: "No. The Deny applies only to the MoEngage role.",
          requires: "Permission to edit the IAM role and its policies.",
          steps: [
            "Copy the MoEngage IPs for your data center and the MoEngage VPC ID shown on the Amazon S3 connection form. If you don't see the ID, contact your Customer Success Manager (CSM).",
            "In IAM, edit the inline policy on the role and add a Deny statement. It blocks requests unless they come from a MoEngage IP or the MoEngage VPC ID, and it covers imports, exports, or both.",
            "Keep both conditions. A policy that allows only IPs blocks buckets in the same region as your data center.",
            "Click Test on the connection in MoEngage. If you also use another authentication method, apply the policy there too.",
          ],
          guide: { label: "Amazon S3: Restrict an Existing Connection", href: CS + "amazon-s3#restrict-an-existing-connection-to-the-moengage-network" },
        },
        {
          label: "Access key [Imports]",
          method: "Deny policy on the IAM user",
          blocks: "No. The Deny applies only to the user whose access key MoEngage uses.",
          requires: "Permission to edit the IAM user and its policies.",
          steps: [
            "Copy the MoEngage IPs for your data center and the MoEngage VPC ID shown on the Amazon S3 connection form. If you don't see the ID, contact your Customer Success Manager (CSM).",
            "In IAM, open the user whose access key MoEngage uses, edit its inline policy, and add a Deny statement for the import actions. It blocks requests unless they come from a MoEngage IP or the MoEngage VPC ID.",
            "Keep both conditions. A policy that allows only IPs blocks buckets in the same region as your data center.",
            "Click Test on the connection in MoEngage. If you also use another authentication method, apply the policy there too.",
          ],
          guide: { label: "Amazon S3: Restrict an Existing Connection", href: CS + "amazon-s3#restrict-an-existing-connection-to-the-moengage-network" },
        },
        {
          label: "IAM Policy [Exports]",
          method: "Deny statement in the bucket policy",
          blocks: "No. The policy is on your bucket, but the Deny names only the MoEngage export role as the principal, so it doesn't affect anyone else.",
          requires: "Permission to edit the bucket policy.",
          steps: [
            "Copy the MoEngage IPs for your data center, the MoEngage VPC ID shown on the Amazon S3 connection form, and the export role ARN for your data center from the Amazon S3 guide.",
            "In S3, open your bucket, go to Permissions > Bucket policy, and add a Deny statement with the export role ARN as the principal. It blocks requests unless they come from a MoEngage IP or the MoEngage VPC ID.",
            "Make sure your Allow statement for the export role also includes s3:AbortMultipartUpload, which large uploads need.",
            "Click Test on the connection in MoEngage. If you also use another authentication method, apply the policy there too.",
          ],
          guide: { label: "Amazon S3: Restrict an Existing Connection", href: CS + "amazon-s3#restrict-an-existing-connection-to-the-moengage-network" },
        },
      ],
    },
    {
      id: "gcs",
      label: "Google Cloud Storage",
      setups: [
        {
          label: "Any project",
          method: "Bucket IP filtering",
          blocks: "Yes. Everyone who uses the bucket must connect from an allowed IP address.",
          requires: "Storage Admin on the bucket.",
          steps: [
            "Give one admin an exemption so you can always remove the filter.",
            "Edit IP filtering on the bucket, and enter the MoEngage IPs and your own IP ranges as allowed ranges.",
            "Enable the filter. It applies immediately, and there is no dry run.",
          ],
          guide: { label: "Google Cloud Storage: Restrict the Bucket", href: CS + "google-cloud-storage#restrict-the-bucket-with-ip-filtering" },
        },
        {
          label: "Project inside a Google Cloud organization",
          method: "VPC Service Controls perimeter",
          blocks: "No, if you add the ingress rules for your users and service accounts.",
          requires: "Access Context Manager Admin at the organization level.",
          steps: [
            "Create an access level with the MoEngage IPs for your data center.",
            "Create a perimeter in dry run mode that restricts the Cloud Storage API, and add ingress rules for MoEngage and your own users.",
            "Check Cloud Logging for blocked requests, and then enforce the perimeter.",
          ],
          guide: { label: "Google Cloud Storage: Restrict the Project", href: CS + "google-cloud-storage#restrict-the-project-with-a-vpc-service-controls-perimeter" },
        },
      ],
    },
    {
      id: "sftp",
      label: "SFTP",
      setups: [
        {
          label: "Server on AWS, Azure, or Google Cloud",
          method: "Inbound rule on the cloud firewall or security group",
          blocks: "Yes. Everyone who connects must come from an allowed IP address.",
          requires: "Access to your cloud firewall or security group.",
          steps: [
            "Make sure a rule lets your own team and systems reach the server.",
            "Add an inbound rule for each MoEngage IP for your data center on the SFTP port.",
            "Delete or narrow any rule that allows the SFTP port from any address.",
          ],
          guide: { label: "SFTP: Enable IP Whitelisting", href: CS + "sftp#enable-ip-whitelisting" },
        },
        {
          label: "Linux server with a host firewall",
          method: "Allow rule in the server firewall (for example, firewalld)",
          blocks: "Yes. Everyone who connects must come from an allowed IP address.",
          requires: "Administrator access to the server.",
          steps: [
            "Make sure a rule lets your own team and systems reach the server.",
            "Allow inbound TCP on the SFTP port from each MoEngage IP for your data center.",
            "Remove any rule that allows the SFTP port from any address, and check any cloud or network firewall in front of the server.",
          ],
          guide: { label: "SFTP: Enable IP Whitelisting", href: CS + "sftp#enable-ip-whitelisting" },
        },
        {
          label: "On-premises server",
          method: "Allow rule on your network firewall",
          blocks: "Yes. Everyone who connects must come from an allowed IP address.",
          requires: "Your network or security team.",
          steps: [
            "Ask your network team to confirm that your own team and systems can still reach the server.",
            "Ask them to allow each MoEngage IP for your data center to the server on the SFTP port, through the NAT or port-forwarding entry if the server has a private address.",
            "Remove any rule that allows the SFTP port from any source address.",
          ],
          guide: { label: "SFTP: Enable IP Whitelisting", href: CS + "sftp#enable-ip-whitelisting" },
        },
        {
          label: "Managed SFTP service",
          method: "Allowed IP list or security group on the service",
          blocks: "Yes. Everyone who connects must come from an allowed IP address.",
          requires: "A service that supports source IP restrictions. For AWS Transfer Family, only VPC-hosted endpoints do.",
          steps: [
            "Check whether the service lets you restrict inbound traffic by source IP address.",
            "If it does, add each MoEngage IP for your data center, keep access for your own team, and remove any open rule.",
            "If it doesn't, ask the provider, or contact your Customer Success Manager (CSM) or the Support team.",
          ],
          guide: { label: "SFTP: Enable IP Whitelisting", href: CS + "sftp#enable-ip-whitelisting" },
        },
      ],
    },
    {
      id: "streams",
      label: "Streams",
      setups: [
        {
          label: "Any setup",
          method: "Allow the IPs on your receiving endpoint",
          blocks: "Depends on your setup.",
          requires: "Control over the firewall or allow list of your receiving endpoint.",
          steps: ["Allow the MoEngage IPs for your data center on the endpoint that receives Streams data."],
          guide: { label: "Streams: Enable IP Whitelisting", href: "/api/data/moengage-streams#enable-ip-whitelisting" },
        },
      ],
    },
  ];

  const [partnerId, setPartnerId] = useState(null);
  const [setupIdx, setSetupIdx] = useState(null);

  const partner = OPTIONS.find((o) => o.id === partnerId) || null;
  const needsSetup = partner ? partner.setups.length > 1 : false;
  const setup = partner
    ? needsSetup
      ? setupIdx === null
        ? null
        : partner.setups[setupIdx]
      : partner.setups[0]
    : null;

  const choose = (id) => {
    setPartnerId(id);
    setSetupIdx(null);
  };

  const optionClass = (active) =>
    "rounded-md border px-3 py-1.5 text-left text-sm font-medium transition " +
    (active
      ? "text-white"
      : "border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800");

  const optionStyle = (active) => (active ? { background: BLUE, borderColor: BLUE } : {});

  const stepLabel = (text) => (
    <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
      {text}
    </div>
  );

  const linkClass = "font-semibold";

  const row = (label, value) => (
    <div className="grid gap-1 border-b border-slate-200 py-2 last:border-b-0 dark:border-slate-700 sm:grid-cols-[160px_1fr] sm:gap-4">
      <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className="text-sm text-black dark:text-white">{value}</div>
    </div>
  );

  return (
    <div
      className="my-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-5"
      style={{ maxWidth: 760 }}
    >
      <div className="mb-4 border-b border-slate-200 pb-3 text-sm font-semibold text-black dark:border-slate-700 dark:text-white">
        Find your IP allowlisting method
      </div>

      <div className="mb-4">
        {stepLabel("1. Select your platform")}
        <div className="flex flex-wrap gap-2">
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={partnerId === o.id}
              onClick={() => choose(o.id)}
              className={optionClass(partnerId === o.id)}
              style={optionStyle(partnerId === o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {needsSetup && (
        <div className="mb-4">
          {stepLabel(partner.setupPrompt || "2. Select your plan or setup")}
          <div className="flex flex-wrap gap-2">
            {partner.setups.map((s, i) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={setupIdx === i}
                onClick={() => setSetupIdx(i)}
                className={optionClass(setupIdx === i)}
                style={optionStyle(setupIdx === i)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div aria-live="polite" role="status">
        {setup && (
          <div
            className="mt-2 rounded-lg border p-4"
            style={{ borderColor: BLUE, background: "rgba(46, 105, 255, 0.05)" }}
          >
            <div className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-widest" style={{ color: BLUE }}>
              {setup.unavailable ? "No IP restriction available" : "Recommended for your setup"}
            </div>
            <div className="mb-3 text-base font-semibold text-black dark:text-white">{setup.method}</div>
            {!setup.unavailable && row("Blocks your other users or apps?", setup.blocks)}
            {setup.requires && row("You need", setup.requires)}
            {row(
              "What to do",
              <ol className="!m-0 list-decimal space-y-1 !pl-5">
                {setup.steps.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            )}
            <div className="mt-3 text-sm">
              <a href={setup.guide.href} className={linkClass} style={{ color: BLUE }}>
                View Setup Guide &rarr;
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
