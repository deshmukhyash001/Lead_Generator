import { useEffect, useRef, useCallback, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import { Table } from "./Table";
import {
  ImageIcon,
  Figma,
  MonitorIcon,
  Sparkles,
  Command,
  Paperclip,
  SendIcon,
  XIcon,
  LoaderIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import * as React from "react";

import './simple.css'


function useAutoResizeTextarea({ minHeight, maxHeight }) {
  const textareaRef = useRef(null);

  const adjustHeight = useCallback(
    (reset) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      if (reset) {
        textarea.style.height = `${minHeight}px`;
        return;
      }

      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY)
      );

      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight]
  );

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) textarea.style.height = `${minHeight}px`;
  }, [minHeight]);

  useEffect(() => {
    const handleResize = () => adjustHeight();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [adjustHeight]);

  return { textareaRef, adjustHeight };
}

const Textarea = React.forwardRef(
  ({ className, containerClassName, showRing = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);

    return (
      <div className={cn("relative", containerClassName)}>
        <textarea
          className={cn(
            "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "transition-all duration-200 ease-in-out",
            "placeholder:text-muted-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50",
            showRing
              ? "focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
              : "",
            className
          )}
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {showRing && isFocused && (
          <motion.span
            className="absolute inset-0 rounded-md pointer-events-none ring-2 ring-offset-0 ring-violet-500/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export function AnimatedAIChat() {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]); // ✅ store API results
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 60,
    maxHeight: 200,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    setLoading(true);
    setResults([]);

    try {
      const response = await fetch("http://127.0.0.1:5000/get_data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });

      if (!response.ok) throw new Error("Failed to submit form");

      const data = await response.json();
      setResults(data.result || []); // ✅ fill table with API result
      setValue("");
      adjustHeight(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full items-center justify-end bg-transparent text-white p-6 relative overflow-hidden">
      {/* Background gradients (keep original design) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full filter blur-[128px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full filter blur-[128px] animate-pulse delay-700" />
        <div className="absolute top-1/4 right-1/3 w-64 h-64 bg-fuchsia-500/10 rounded-full filter blur-[96px] animate-pulse delay-1000" />
      </div>

      <div className="w-full bg-black rounded-xl shadow-md shadow-zinc-900 max-w-2xl mx-auto relative">
        <motion.div
          className="relative z-10 space-y-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* --- Search Form (unchanged) --- */}
          <form onSubmit={handleSubmit}>
            <div className="p-4">
              <Textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  adjustHeight();
                }}
                placeholder="Leads you want ?..."
                containerClassName="w-full"
                className="w-full px-4 py-3 resize-none bg-transparent border-none text-white/90 text-sm focus:outline-none placeholder:text-white/20 min-h-[60px]"
                style={{ overflow: "hidden" }}
                showRing={false}
              />
            </div>

            {attachments.length > 0 && (
              <div className="px-4 pb-3 flex gap-2 flex-wrap">
                {attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-xs bg-white/[0.03] py-1.5 px-3 rounded-lg text-white/70"
                  >
                    <span>{file}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) =>
                          prev.filter((_, i) => i !== index)
                        )
                      }
                      className="text-white/40 hover:text-white"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 border-t border-white/[0.05] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => [
                      ...prev,
                      `file-${Math.floor(Math.random() * 1000)}.pdf`,
                    ])
                  }
                  className="p-2 text-white/40 hover:text-white/90 rounded-lg"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  data-command-button
                  className="p-2 text-white/40 hover:text-white/90 rounded-lg"
                >
                  <Command className="w-4 h-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-white text-black flex items-center gap-2 text-sm font-medium"
              >
                {loading ? (
                  <LoaderIcon className="w-4 h-4 animate-spin" />
                ) : (
                  <SendIcon className="w-4 h-4" />
                )}
                <span>Send</span>
              </button>
            </div>
          </form>

          {/* --- Results Table (added, respects original layout) --- */}
          {results.length > 0 && (
            <div className="px-4 pb-6 heightttttt overflow-scroll">
              <Table>
                <Table.Header className=" sticky">
                  <Table.Row>
                    <Table.Head>Name</Table.Head>
                    <Table.Head>Location</Table.Head>
                    <Table.Head>Email</Table.Head>
                    <Table.Head>Phone</Table.Head>
                  </Table.Row>
                </Table.Header>
                <Table.Body striped interactive>
                  {results.map((row, idx) => (
                    <Table.Row key={idx}>
                      <Table.Cell>{row.name}</Table.Cell>
                      <Table.Cell>{row.location}</Table.Cell>
                      <Table.Cell>{row.email || "—"}</Table.Cell>
                      <Table.Cell>{row.phone_number || "—"}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
