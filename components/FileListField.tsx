"use client";

import { useState } from "react";
import { Plus, Trash2, List, Columns2 } from "lucide-react";
import type { FileItem } from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";

interface FileListFieldProps {
  label: string;
  required?: boolean;
  helperText: string;
  prefix: "input" | "final output";
  items: FileItem[];
  onChange: (items: FileItem[]) => void;
}

export function FileListField({
  label,
  required = true,
  helperText,
  prefix,
  items,
  onChange,
}: FileListFieldProps) {
  const [compactTable, setCompactTable] = useState(false);

  function addItem() {
    const nextIndex = items.length + 1;
    onChange([
      ...items,
      {
        name: `${prefix} ${nextIndex}`,
        fileType: "",
        description: "",
      },
    ]);
  }

  function updateItem(index: number, patch: Partial<FileItem>) {
    const next = items.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange(next);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, idx) => idx !== index));
  }

  const allItemsCopyText = items
    .map(
      (item, i) =>
        `${item.name || `${prefix} ${i + 1}`} | ${item.fileType || "file"} | ${item.description}`
    )
    .join("\n");

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[13px] font-semibold text-[#1f2937]">
          {label}
          {required && <span className="ml-0.5 text-[#374151]">*</span>}
        </label>
        {items.length > 0 && <CopyButton value={allItemsCopyText} label="Copy list" />}
      </div>
      <p className="text-[11.5px] leading-relaxed text-[#6b7280]">{helperText}</p>

      <div className="rounded-md border border-[#e5e7eb] bg-white">
        {items.length === 0 ? (
          <div className="flex h-[74px] items-center justify-center text-[12px] text-[#9ca3af]">
            No items yet
          </div>
        ) : compactTable ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead className="border-b border-[#eceef2] bg-[#fafbfc] text-[11px] font-medium text-[#6b7280]">
                <tr>
                  <th className="px-3 py-2 w-32">Name</th>
                  <th className="px-3 py-2 w-28">File type</th>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-2 py-2 w-20 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5]">
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(idx, { name: e.target.value })}
                        placeholder={`${prefix} ${idx + 1}`}
                        className="w-full rounded border border-[#e5e7eb] px-2 py-1 text-[12px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.fileType}
                        onChange={(e) => updateItem(idx, { fileType: e.target.value })}
                        placeholder=".zip / .pdf"
                        className="w-full rounded border border-[#e5e7eb] px-2 py-1 text-[12px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(idx, { description: e.target.value })}
                        placeholder="Describe this file..."
                        className="w-full rounded border border-[#e5e7eb] px-2 py-1 text-[12px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2 text-right">
                      <div className="inline-flex items-center gap-1">
                        <CopyButton
                          value={`${item.name} (${item.fileType}): ${item.description}`}
                          label=""
                        />
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          title="Remove row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="divide-y divide-[#f1f3f5]">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 items-center gap-2 px-3 py-2.5"
              >
                <div className="col-span-3">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(idx, { name: e.target.value })}
                    placeholder={`${prefix} ${idx + 1}`}
                    className="w-full rounded border border-[#e5e7eb] px-2.5 py-1.5 text-[12px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="text"
                    value={item.fileType}
                    onChange={(e) => updateItem(idx, { fileType: e.target.value })}
                    placeholder=".zip / .csv"
                    className="w-full rounded border border-[#e5e7eb] px-2.5 py-1.5 text-[12px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                  />
                </div>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(idx, { description: e.target.value })}
                    placeholder="What is in this file?"
                    className="w-full rounded border border-[#e5e7eb] px-2.5 py-1.5 text-[12px] text-[#1f2937] focus:border-[#5b4ff0] focus:outline-none"
                  />
                </div>
                <div className="col-span-2 flex items-center justify-end gap-1">
                  <CopyButton
                    value={`${item.name} (${item.fileType}) - ${item.description}`}
                    label="Copy"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title="Remove row"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] shadow-2xs transition-colors hover:bg-[#f9fafb]"
        >
          <Plus className="h-3.5 w-3.5 text-[#4b5563]" />
          <span>Add Item</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCompactTable(false)}
            title="Row layout"
            className={`rounded border p-1 ${
              !compactTable
                ? "border-[#d1d5db] bg-[#f3f4f6] text-[#1f2937]"
                : "border-[#e5e7eb] bg-white text-[#9ca3af] hover:text-[#4b5563]"
            }`}
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCompactTable(true)}
            title="Table layout"
            className={`rounded border p-1 ${
              compactTable
                ? "border-[#d1d5db] bg-[#f3f4f6] text-[#1f2937]"
                : "border-[#e5e7eb] bg-white text-[#9ca3af] hover:text-[#4b5563]"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
