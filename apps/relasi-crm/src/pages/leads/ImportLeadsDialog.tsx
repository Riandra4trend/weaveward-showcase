import clsx from "clsx";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, ArrowRight, Check, CircleCheck, CircleExclamationPoint, Download, FileSpreadsheet, FileUp, TriangleExclamationPoint, X } from "lucide-react";
import { useMemo, useState, type DragEvent } from "react";
import { importLeads, type NewLeadInput } from "../../db/actions";
import { INDUSTRIES, LEAD_SOURCES } from "../../db/catalog";
import { db } from "../../db/db";
import type { Industry, LeadSource } from "../../db/types";
import { OwnerSelect } from "../../components/create/CreateProvider";
import { downloadCsv, parseCsv } from "../../lib/csv";
import { formatNumber, pluralize } from "../../lib/format";
import { useSession } from "../../state/session";
import { Button } from "../../ui/Button";
import { Dialog } from "../../ui/Dialog";
import { Badge } from "../../ui/display";
import { Checkbox, Field, Select } from "../../ui/forms";
import { EMAIL_PATTERN, LEAD_INTERESTS, LEAD_TIMEFRAMES } from "./parts";

type TargetKey =
	| "firstName"
	| "lastName"
	| "title"
	| "companyName"
	| "email"
	| "phone"
	| "industry"
	| "city"
	| "employees"
	| "source"
	| "interest"
	| "message"
	| "budgetEstimate"
	| "timeframe";

interface Target {
	key: TargetKey;
	label: string;
	required?: boolean;
	aliases: string[];
}

const TARGETS: Target[] = [
	{ key: "firstName", label: "First name", required: true, aliases: ["firstname", "first", "givenname", "namadepan", "name", "fullname", "nama", "contactname", "contact"] },
	{ key: "lastName", label: "Last name", aliases: ["lastname", "last", "surname", "familyname", "namabelakang"] },
	{ key: "companyName", label: "Company", required: true, aliases: ["company", "companyname", "organisation", "organization", "perusahaan", "account"] },
	{ key: "email", label: "Email", required: true, aliases: ["email", "emailaddress", "mail", "surel"] },
	{ key: "title", label: "Job title", aliases: ["title", "jobtitle", "position", "jabatan", "role"] },
	{ key: "phone", label: "Phone or WhatsApp", aliases: ["phone", "phonenumber", "mobile", "whatsapp", "wa", "telepon", "hp", "telp"] },
	{ key: "city", label: "City", aliases: ["city", "kota", "location", "lokasi"] },
	{ key: "industry", label: "Industry", aliases: ["industry", "industri", "sector", "sektor"] },
	{ key: "employees", label: "Employees", aliases: ["employees", "employeecount", "companysize", "size", "headcount", "karyawan", "jumlahkaryawan"] },
	{ key: "source", label: "Source", aliases: ["source", "leadsource", "sumber", "channel"] },
	{ key: "interest", label: "Interested in", aliases: ["interest", "interestedin", "product", "produk", "solution"] },
	{ key: "message", label: "Message", aliases: ["message", "notes", "note", "pesan", "comment", "comments", "enquiry", "inquiry"] },
	{ key: "budgetEstimate", label: "Budget estimate", aliases: ["budget", "budgetestimate", "estimatedbudget", "anggaran"] },
	{ key: "timeframe", label: "Timeframe", aliases: ["timeframe", "timeline", "waktu"] },
];

const SAMPLE_HEADER = ["first_name", "last_name", "job_title", "company", "email", "phone", "city", "industry", "employees", "source", "message"];
const SAMPLE_ROWS = [
	["Rudi", "Hartono", "IT Manager", "PT Mitra Baja Perkasa", "rudi.hartono@mitrabaja.example", "+62 21 0555 2301", "Bekasi", "Manufacturing", "420", "Event", "Met at the Jakarta cloud summit, asked about ERP for two plants."],
	["Sari", "Wulandari", "Finance Director", "PT Kopi Nusantara Jaya", "sari.w@kopinusantara.example", "+62 21 0555 2302", "Bandung", "Retail", "180", "Website", "Requested pricing for HRIS and payroll for 180 staff."],
	["Yoga", "Prasetyo", "Head of Operations", "CV Armada Timur", "yoga@armadatimur.example", "+62 21 0555 2303", "Surabaya", "Logistics", "95", "WhatsApp", "Wants SD-WAN for 12 depots, budget approved for next quarter."],
	["Melati", "Anggraini", "HR Manager", "RS Harapan Sehat", "melati.anggraini@harapansehat.example", "", "Malang", "Healthcare", "650", "Referral", "Referred by a partner; needs payroll with BPJS calculation."],
	["Bayu", "Firmansyah", "CTO", "PT Lumbung Tani Digital", "bayu@lumbungtani.example", "+62 21 0555 2305", "Makassar", "Agribusiness", "60", "LinkedIn", "Asked for a case study on cloud backup."],
	["Indah", "Permata", "Procurement Lead", "PT Graha Properti Indah", "indah.permata@", "+62 21 0555 2306", "Tangerang", "Property", "240", "Website", "Needs three quotations for document management."],
	["Agus", "Setiawan", "General Manager", "Hotel Samudra Bali", "agus.setiawan@samudrabali.example", "+62 21 0555 2307", "Denpasar", "Hospitality", "310", "Event", "Visited the Surabaya roadshow booth, wants endpoint security."],
	["Sari", "Wulandari", "Finance Director", "PT Kopi Nusantara Jaya", "sari.w@kopinusantara.example", "+62 21 0555 2302", "Bandung", "Retail", "180", "Website", "Second form submission from the same person."],
];

const MAX_ROWS = 2000;
const STEPS = ["Upload", "Map columns", "Review"] as const;
type Step = 0 | 1 | 2;
type Mapping = Record<TargetKey, number>;

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

function autoMap(header: string[]): Mapping {
	const used = new Set<number>();
	const mapping = {} as Mapping;
	for (const target of TARGETS) {
		const index = header.findIndex((h, i) => !used.has(i) && target.aliases.includes(normalise(h)));
		mapping[target.key] = index;
		if (index >= 0) used.add(index);
	}
	return mapping;
}

const INTEREST_KEYWORDS: [RegExp, string][] = [
	[/\berp\b/i, "Cloud ERP"],
	[/hris|payroll|bpjs/i, "HRIS and payroll"],
	[/security|antivirus|endpoint/i, "Endpoint security"],
	[/sd-?wan|branch network/i, "SD-WAN"],
	[/backup/i, "Cloud backup"],
	[/document|archive|arsip/i, "Document management"],
	[/support|helpdesk/i, "Managed support"],
];

function matchOption<T extends string>(value: string, options: readonly T[]): T | undefined {
	const key = normalise(value);
	return key ? options.find((o) => normalise(o) === key) : undefined;
}

interface Defaults {
	ownerId: string;
	source: LeadSource;
	industry: Industry;
	interest: string;
}

interface RowResult {
	line: number;
	input: NewLeadInput;
	issues: string[];
	duplicate: "existing" | "file" | null;
}

function buildRows(rows: string[][], mapping: Mapping, defaults: Defaults, existingEmails: Set<string>): RowResult[] {
	const seen = new Set<string>();
	return rows.map((row, i) => {
		const cell = (key: TargetKey) => {
			const index = mapping[key];
			return index >= 0 ? (row[index] ?? "").trim() : "";
		};
		let firstName = cell("firstName");
		let lastName = cell("lastName");
		if (mapping.lastName < 0 && firstName.includes(" ")) {
			const parts = firstName.split(/\s+/);
			firstName = parts.shift() ?? "";
			lastName = parts.join(" ");
		}
		const message = cell("message");
		const email = cell("email").toLowerCase();
		const interest = matchOption(cell("interest"), LEAD_INTERESTS) ?? INTEREST_KEYWORDS.find(([pattern]) => pattern.test(`${cell("interest")} ${message}`))?.[1] ?? defaults.interest;
		const input: NewLeadInput = {
			firstName,
			lastName,
			title: cell("title"),
			companyName: cell("companyName"),
			industry: matchOption(cell("industry"), INDUSTRIES) ?? defaults.industry,
			city: cell("city") || "Jakarta",
			employees: Number(cell("employees").replace(/[^\d]/g, "")) || 0,
			email,
			phone: cell("phone"),
			source: matchOption(cell("source"), LEAD_SOURCES) ?? defaults.source,
			ownerId: defaults.ownerId,
			interest,
			message,
			budgetEstimate: Number(cell("budgetEstimate").replace(/[^\d]/g, "")) || 0,
			timeframe: matchOption(cell("timeframe"), LEAD_TIMEFRAMES) ?? "Exploring",
		};
		const issues: string[] = [];
		if (!input.firstName) issues.push("Missing first name");
		if (!input.companyName) issues.push("Missing company");
		if (!email) issues.push("Missing email");
		else if (!EMAIL_PATTERN.test(email)) issues.push(`"${email}" is not a valid email`);
		let duplicate: RowResult["duplicate"] = null;
		if (email && existingEmails.has(email)) duplicate = "existing";
		else if (email && seen.has(email)) duplicate = "file";
		if (email) seen.add(email);
		return { line: i + 2, input, issues, duplicate };
	});
}

export interface ImportLeadsDialogProps {
	open: boolean;
	onClose: () => void;
	onImported: (count: number) => void;
}

/** Three-step CSV import: upload, map columns, review with validation and duplicate checks. */
export function ImportLeadsDialog({ open, onClose, onImported }: ImportLeadsDialogProps) {
	const { isRep, userId } = useSession();
	const existingEmails = useLiveQuery(async () => new Set((await db.leads.toArray()).map((l) => l.email.trim().toLowerCase())), []);
	const [step, setStep] = useState<Step>(0);
	const [fileName, setFileName] = useState("");
	const [header, setHeader] = useState<string[]>([]);
	const [rows, setRows] = useState<string[][]>([]);
	const [mapping, setMapping] = useState<Mapping>(() => autoMap([]));
	const [defaults, setDefaults] = useState<Defaults>({ ownerId: "", source: "Website", industry: "Professional services", interest: "Cloud ERP" });
	const [skipDuplicates, setSkipDuplicates] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [dragging, setDragging] = useState(false);
	const [busy, setBusy] = useState(false);
	const [lastOpen, setLastOpen] = useState(false);
	if (open !== lastOpen) {
		setLastOpen(open);
		if (open) {
			setStep(0);
			setFileName("");
			setHeader([]);
			setRows([]);
			setError(null);
			setSkipDuplicates(true);
			setDefaults({ ownerId: isRep ? userId : "", source: "Website", industry: "Professional services", interest: "Cloud ERP" });
		}
	}

	const load = (name: string, text: string) => {
		const parsed = parseCsv(text);
		const [head, ...body] = parsed;
		if (!head || body.length === 0) {
			setError("We could not find a header row and at least one lead in that file. Check that it is a comma or semicolon separated CSV.");
			return;
		}
		if (body.length > MAX_ROWS) {
			setError(`That file has ${formatNumber(body.length)} rows. Split it into files of ${formatNumber(MAX_ROWS)} leads or fewer.`);
			return;
		}
		setError(null);
		setFileName(name);
		setHeader(head.map((h) => h.trim()));
		setRows(body);
		setMapping(autoMap(head));
		setStep(1);
	};

	const readFile = async (file: File | undefined) => {
		if (!file) return;
		if (!/\.(csv|txt)$/i.test(file.name) && !file.type.includes("csv")) {
			setError(`"${file.name}" is not a CSV file. Export your sheet as CSV (comma separated) and try again.`);
			return;
		}
		load(file.name, await file.text());
	};

	const onDrop = (event: DragEvent<HTMLLabelElement>) => {
		event.preventDefault();
		setDragging(false);
		void readFile(event.dataTransfer.files[0]);
	};

	const missingRequired = TARGETS.filter((t) => t.required && mapping[t.key] < 0);
	const results = useMemo(() => (step === 2 ? buildRows(rows, mapping, defaults, existingEmails ?? new Set()) : []), [step, rows, mapping, defaults, existingEmails]);
	const invalid = results.filter((r) => r.issues.length > 0);
	const duplicates = results.filter((r) => r.issues.length === 0 && r.duplicate);
	const ready = results.filter((r) => r.issues.length === 0 && (!skipDuplicates || !r.duplicate));

	const runImport = async () => {
		if (!ready.length) return;
		setBusy(true);
		try {
			const count = await importLeads(ready.map((r) => r.input));
			onImported(count);
		} catch {
			setError("The import could not be saved. Nothing was added; please try again.");
		} finally {
			setBusy(false);
		}
	};

	const footer =
		step === 0 ? (
			<Button variant="ghost" onClick={onClose}>
				Cancel
			</Button>
		) : step === 1 ? (
			<>
				<Button variant="ghost" icon={<ArrowLeft aria-hidden />} onClick={() => setStep(0)}>
					Choose another file
				</Button>
				<Button variant="primary" disabled={missingRequired.length > 0} onClick={() => setStep(2)}>
					Review {pluralize(rows.length, "row")} <ArrowRight aria-hidden />
				</Button>
			</>
		) : (
			<>
				<Button variant="ghost" icon={<ArrowLeft aria-hidden />} onClick={() => setStep(1)}>
					Back to mapping
				</Button>
				<Button variant="primary" icon={<Check aria-hidden />} disabled={ready.length === 0 || busy} onClick={() => void runImport()}>
					{busy ? "Importing" : `Import ${pluralize(ready.length, "lead")}`}
				</Button>
			</>
		);

	return (
		<Dialog open={open} onClose={onClose} size="xl" title="Import leads from CSV" description="Leads arrive with status New and are scored with your rules. The file never leaves this browser." footer={footer}>
			<ol className="mb-5 flex items-center gap-2 text-xs font-medium" aria-label="Import steps">
				{STEPS.map((label, i) => (
					<li key={label} aria-current={step === i ? "step" : undefined} className="flex min-w-0 items-center gap-2">
						<span
							className={clsx(
								"grid size-6 shrink-0 place-items-center rounded-full text-2xs font-semibold tabular-nums ring-1 ring-inset transition-colors duration-200",
								i < step ? "bg-brand-600 text-white ring-brand-600" : i === step ? "bg-brand-50 text-brand-700 ring-brand-300 dark:bg-brand-500/15 dark:text-brand-200 dark:ring-brand-500/40" : "bg-sunken text-muted ring-line",
							)}
						>
							{i < step ? <Check className="size-3.5" aria-label="Done" /> : i + 1}
						</span>
						<span className={clsx("truncate", i === step ? "text-fg" : "text-muted")}>{label}</span>
						{i < STEPS.length - 1 ? <span className="h-px w-4 shrink-0 bg-line-strong sm:w-10" aria-hidden /> : null}
					</li>
				))}
			</ol>

			{error ? (
				<div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-danger-soft px-3.5 py-3 text-sm text-danger dark:border-rose-500/30">
					<CircleExclamationPoint className="mt-0.5 size-4 shrink-0" aria-hidden />
					<p className="min-w-0 flex-1">{error}</p>
					<button type="button" onClick={() => setError(null)} aria-label="Dismiss message" className="-m-1 grid size-7 place-items-center rounded-md hover:bg-rose-100 dark:hover:bg-rose-500/20">
						<X className="size-4" aria-hidden />
					</button>
				</div>
			) : null}

			{step === 0 ? (
				<div className="space-y-4">
					<label
						onDragOver={(event) => {
							event.preventDefault();
							setDragging(true);
						}}
						onDragLeave={() => setDragging(false)}
						onDrop={onDrop}
						className={clsx(
							"flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-150 focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-500/20",
							dragging ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-line-strong bg-sunken/50 hover:border-brand-400 hover:bg-hover",
						)}
					>
						<span className="mb-3 grid size-12 place-items-center rounded-xl border border-line bg-surface text-accent shadow-card">
							<FileUp className="size-5" aria-hidden />
						</span>
						<span className="text-sm font-semibold text-fg">Drop a CSV file here, or click to choose one</span>
						<span className="mt-1 text-sm text-muted">Comma or semicolon separated, up to {formatNumber(MAX_ROWS)} leads. Excel and Google Sheets exports work.</span>
						<input
							type="file"
							accept=".csv,text/csv"
							className="sr-only"
							onChange={(event) => {
								void readFile(event.target.files?.[0]);
								event.target.value = "";
							}}
						/>
					</label>
					<div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center">
						<FileSpreadsheet className="hidden size-5 shrink-0 text-subtle sm:block" aria-hidden />
						<div className="min-w-0 flex-1">
							<p className="text-sm font-medium text-fg">No file at hand?</p>
							<p className="text-sm text-muted">Load the sample with eight event leads (including one bad email and one duplicate), or download the template.</p>
						</div>
						<div className="flex shrink-0 gap-2">
							<Button size="sm" icon={<Download aria-hidden />} onClick={() => downloadCsv("relasi-lead-template.csv", SAMPLE_HEADER, SAMPLE_ROWS.slice(0, 1))}>
								Template
							</Button>
							<Button size="sm" variant="primary" onClick={() => load("event-leads-sample.csv", [SAMPLE_HEADER, ...SAMPLE_ROWS].map((r) => r.map((c) => (/[",]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(",")).join("\n"))}>
								Use sample file
							</Button>
						</div>
					</div>
				</div>
			) : null}

			{step === 1 ? (
				<div className="space-y-5">
					<p className="flex flex-wrap items-center gap-2 text-sm text-muted">
						<FileSpreadsheet className="size-4 text-subtle" aria-hidden />
						<span className="font-medium text-fg">{fileName}</span>
						<span>
							{pluralize(rows.length, "row")}, {pluralize(header.length, "column")}. We matched the columns we recognised; adjust any that look wrong.
						</span>
					</p>
					<div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
						{TARGETS.map((target) => {
							const index = mapping[target.key];
							const sample = index >= 0 ? rows.find((r) => (r[index] ?? "").trim())?.[index]?.trim() : undefined;
							return (
								<Field
									key={target.key}
									label={
										<>
											{target.label}
											{target.required ? <span className="text-danger"> (required)</span> : null}
										</>
									}
									error={target.required && index < 0 ? "Choose the column that holds this." : null}
									hint={sample ? `For example: ${sample.length > 40 ? `${sample.slice(0, 40)}...` : sample}` : index < 0 ? "Not imported" : "Column is empty"}
								>
									{(p) => (
										<Select {...p} value={String(index)} onChange={(e) => setMapping((m) => ({ ...m, [target.key]: Number(e.target.value) }))}>
											<option value="-1">Do not import</option>
											{header.map((h, i) => (
												<option key={i} value={i}>
													{h || `Column ${i + 1}`}
												</option>
											))}
										</Select>
									)}
								</Field>
							);
						})}
					</div>
					<div className="rounded-lg border border-line bg-sunken/50 p-4">
						<h3 className="text-sm font-semibold text-fg">Defaults for missing values</h3>
						<p className="mt-0.5 text-xs text-muted">Used when a column is not imported or a cell does not match a known value.</p>
						<div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
							<Field label="Owner" hint={isRep ? "Your imports are assigned to you." : undefined}>
								{(p) => <OwnerSelect {...p} value={defaults.ownerId} onChange={(ownerId) => setDefaults((d) => ({ ...d, ownerId }))} allowUnassigned />}
							</Field>
							<Field label="Source">
								{(p) => (
									<Select {...p} value={defaults.source} onChange={(e) => setDefaults((d) => ({ ...d, source: e.target.value as LeadSource }))}>
										{LEAD_SOURCES.map((s) => (
											<option key={s}>{s}</option>
										))}
									</Select>
								)}
							</Field>
							<Field label="Industry">
								{(p) => (
									<Select {...p} value={defaults.industry} onChange={(e) => setDefaults((d) => ({ ...d, industry: e.target.value as Industry }))}>
										{INDUSTRIES.map((s) => (
											<option key={s}>{s}</option>
										))}
									</Select>
								)}
							</Field>
							<Field label="Interested in">
								{(p) => (
									<Select {...p} value={defaults.interest} onChange={(e) => setDefaults((d) => ({ ...d, interest: e.target.value }))}>
										{LEAD_INTERESTS.map((s) => (
											<option key={s}>{s}</option>
										))}
									</Select>
								)}
							</Field>
						</div>
					</div>
				</div>
			) : null}

			{step === 2 ? (
				<div className="space-y-4">
					<div className="grid grid-cols-3 gap-2 sm:gap-3">
						<Summary tone="success" label="Ready to import" value={ready.length} />
						<Summary tone="warning" label={skipDuplicates ? "Duplicates skipped" : "Duplicates included"} value={duplicates.length} />
						<Summary tone="danger" label="Rows with errors" value={invalid.length} />
					</div>
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
						<Checkbox checked={skipDuplicates} onChange={(e) => setSkipDuplicates(e.target.checked)} label="Skip leads whose email already exists" />
						{invalid.length ? <p className="text-xs text-muted">Rows with errors are left out. Fix them in the file and import again.</p> : null}
					</div>
					<ul className="divide-y divide-line overflow-hidden rounded-lg border border-line" aria-label="Rows in the file">
						{results.slice(0, 200).map((r) => {
							const state = r.issues.length ? "error" : r.duplicate ? "duplicate" : "ready";
							return (
								<li key={r.line} className={clsx("flex items-start gap-3 px-3 py-2.5 sm:items-center", state === "error" && "bg-danger-soft/40")}>
									<span className="mt-0.5 w-8 shrink-0 text-xs tabular-nums text-subtle sm:mt-0">
										<span className="sr-only">Line </span>
										{r.line}
									</span>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-medium text-fg">
											{`${r.input.firstName} ${r.input.lastName}`.trim() || "No name"}
											<span className="font-normal text-muted">, {r.input.companyName || "no company"}</span>
										</p>
										<p className="truncate text-xs text-muted">
											{r.input.email || "No email"} · {r.input.source} · {r.input.interest}
										</p>
										{state === "error" ? <p className="mt-0.5 text-xs font-medium text-danger">{r.issues.join(", ")}</p> : null}
									</div>
									{state === "ready" ? (
										<Badge tone="success" icon={<CircleCheck aria-hidden />}>
											Ready
										</Badge>
									) : state === "duplicate" ? (
										<Badge tone="warning" icon={<TriangleExclamationPoint aria-hidden />}>
											{r.duplicate === "existing" ? "Already in Relasi" : "Repeated in file"}
										</Badge>
									) : (
										<Badge tone="danger" icon={<CircleExclamationPoint aria-hidden />}>
											Error
										</Badge>
									)}
								</li>
							);
						})}
					</ul>
					{results.length > 200 ? <p className="text-xs text-muted">Showing the first 200 of {formatNumber(results.length)} rows; all valid rows are imported.</p> : null}
				</div>
			) : null}
		</Dialog>
	);
}

function Summary({ tone, label, value }: { tone: "success" | "warning" | "danger"; label: string; value: number }) {
	return (
		<div className="rounded-lg border border-line bg-surface p-3">
			<p className={clsx("text-xl font-semibold tabular-nums", tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-danger")}>{formatNumber(value)}</p>
			<p className="mt-0.5 text-xs text-muted">{label}</p>
		</div>
	);
}
