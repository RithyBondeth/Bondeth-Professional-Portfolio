"use client";
import { useState } from "react";
import {
  configuration,
  policyFrom,
  readConfiguration,
} from "../domain/configuration";
import { versions, type Version } from "../lib/versions";
import type { Run } from "./run-history";
import { useSession } from "../lib/session";
import { chip, editor } from "./experiment-controls";

export function downloadFile(filename: string, data: unknown) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.href = url;
  link.download = filename + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function VersionLibrary<T>({
  lab,
  lang,
  current,
  load,
  restore,
}: {
  lab: string;
  lang: string;
  current?: Run<T>;
  load: (run: Run<T>) => void;
  restore: (inputs: T) => void;
}) {
  const km = lang === "km";
  const session = useSession();
  const [rows, setRows] = useState<Version<T>[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const [confirm, setConfirm] = useState<number>();
  const key = lab + ":" + lang;
  async function sync(change?: Parameters<typeof versions<T>>[1]) {
    setBusy(true);
    setNotice("");
    setConfirm(undefined);
    try {
      setRows(await versions(key, change));
      if (change) setNotice(km ? "បានធ្វើបច្ចុប្បន្នភាព។" : "Library updated.");
    } catch {
      setNotice(
        km
          ? "មិនអាចចូលប្រើទំហំផ្ទុកបានទេ។ សូមពិនិត្យការកំណត់កម្មវិធីរុករក។"
          : "Could not access storage. Check browser permissions and free space.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function importFile(file: File) {
    setBusy(true);
    try {
      if (file.size > 5000000) throw Error();
      const data = readConfiguration(JSON.parse(await file.text()), lab, lang);
      session.configure(data.policy);
      restore(data.inputs as T);
      setNotice(km ? "បាននាំចូលការកំណត់។" : "Configuration imported.");
    } catch {
      setNotice(
        km
          ? "ឯកសារមិនត្រឹមត្រូវ។ ប្រើឯកសាររបស់ Lab និងភាសានេះ។"
          : "Invalid file. Choose an export for this lab and language under 5 MB.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-4 border-t border-border/50 pt-4 text-xs leading-6">
      <button
        type="button"
        className={chip}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) void sync();
        }}
      >
        {km ? "កំណែដែលបានរក្សាទុក" : "Saved versions"} {open ? "−" : "+"}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          <p className="text-muted-foreground">
            {km
              ? "ការរក្សាទុកកំណែរួមមានទិន្នន័យបញ្ចូល និងលទ្ធផលក្នុងកម្មវិធីរុករកនេះ។ កុំរក្សាទុកទិន្នន័យឯកជន។ ការសម្អាតប្រវត្តិមិនលុបកំណែទេ។"
              : "Saving a version stores inputs and results in this browser until deleted or site data is cleared. Avoid private data. Clearing history keeps saved versions."}{" "}
            ({rows.length}/20)
          </p>
          {current && (
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1">
                {km ? "ឈ្មោះការសាកល្បង" : "Experiment name"}
                <input
                  className={editor + " min-w-32 py-2"}
                  value={name}
                  maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <button
                type="button"
                className={chip}
                disabled={busy || !name.trim() || rows.length >= 20}
                onClick={() => sync({ name: name.trim(), run: current })}
              >
                {km ? "រក្សាទុកកំណែ" : "Save version"} #{current.id}
              </button>
              <button
                type="button"
                className={chip}
                onClick={() =>
                  downloadFile(lab + "-settings", {
                    version: 1,
                    lang,
                    lab,
                    settingsOnly: true,
                    policy: policyFrom(current.policy),
                    inputs: configuration(lab, current.inputs, true),
                  })
                }
              >
                {km ? "ចែករំលែកតែការកំណត់" : "Export settings only"}
              </button>
            </div>
          )}
          <label className="block">
            {km ? "នាំចូលការកំណត់" : "Import configuration"}
            <input
              type="file"
              accept=".json"
              disabled={busy}
              className="block w-full file:mr-2 file:min-h-11 file:text-primary"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void importFile(file);
              }}
            />
          </label>
          <p className="text-muted-foreground">
            {km
              ? "នាំចូលការកំណត់ពីលទ្ធផលទីមួយ ដោយបិទម៉ូដែលផ្ទាល់។ ឯកសារការកំណត់តែប៉ុណ្ណោះមិនមានអត្ថបទផ្ទាល់ខ្លួនទេ។"
              : "Import replaces inputs from the first run with live mode off. Settings-only files omit custom text, templates and results."}
          </p>
          <p role="status">{notice}</p>
          {rows.map((item) => (
            <div
              key={item.revision}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-border/50 p-3"
            >
              <span className="min-w-0 flex-1 wrap-anywhere">
                {item.name} · v{item.revision} ·{" "}
                {new Date(item.run.timestamp).toLocaleString(lang)}
              </span>
              <button
                type="button"
                className={chip}
                onClick={() =>
                  load({
                    ...item.run,
                    title: item.name + " · v" + item.revision,
                  })
                }
              >
                {km ? "បន្ថែមទៅប្រវត្តិ" : "Load into history"}
              </button>
              <button
                type="button"
                disabled={busy}
                className={chip}
                onClick={() =>
                  confirm === item.revision
                    ? sync({ remove: item.revision })
                    : setConfirm(item.revision)
                }
              >
                {confirm === item.revision
                  ? km
                    ? "បញ្ជាក់ការលុប"
                    : "Confirm deletion"
                  : km
                    ? "លុប"
                    : "Delete"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
