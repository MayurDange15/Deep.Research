import { isValidElement, useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, RotateCcw, Cpu, User } from "lucide-react";
import {
  Button,
  Callout,
  CodeBlock,
  CornerBrackets,
  IconButton,
  Pill,
} from "jarvis-react-ui";

export default function MessageBubble({ message, onRetry }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const isError = message.isError;

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}
    >
      {isUser ? (
        <div className="flex max-w-[90%] sm:max-w-[78%] items-end gap-2.5">
          <CornerBrackets focused size={6}>
            <div className="rounded-[2px] border border-accent bg-accent/12 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-text shadow-[var(--glow-inner)] whitespace-pre-wrap break-words">
              <div className="mb-1 flex items-center justify-end gap-2 text-[9px] uppercase tracking-[1.6px] text-gold-bright">
                <span>OPERATOR // QUERY</span>
              </div>
              <div>{message.content}</div>
            </div>
          </CornerBrackets>
          <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-gold-dim bg-surface text-gold-bright">
            <User className="h-4 w-4" />
          </div>
        </div>
      ) : (
        <div className="flex w-full max-w-full items-start gap-2.5 sm:gap-3.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border ${
              isError
                ? "border-error/60 bg-error/10 text-error shadow-[var(--glow-error)]"
                : "border-border-bright bg-surface text-gold-bright shadow-[var(--glow-inner)]"
            }`}
          >
            <Cpu className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            {isError ? (
              <Callout variant="error" title="TRANSMISSION FAILED">
                <p className="text-xs leading-relaxed text-text-secondary">
                  {message.content}
                </p>
                {onRetry && (
                  <div className="mt-3">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => onRetry(message.id)}
                    >
                      <span className="inline-flex items-center gap-1.5 uppercase tracking-[1.2px]">
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Retry Query
                      </span>
                    </Button>
                  </div>
                )}
              </Callout>
            ) : (
              <div>
                <CornerBrackets size={8}>
                  <div className="relative rounded-[2px] border border-border bg-surface/92 px-3.5 py-3 sm:px-5 sm:py-4 shadow-[var(--glow-inner)]">
                    {/* HUD readout strip */}
                    <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-border pb-2">
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold-bright shadow-[var(--glow-gold)]" />
                        <span className="text-[10px] font-medium uppercase tracking-[1.8px] text-text-secondary">
                          REDSHIFT // RESPONSE
                        </span>
                      </div>
                      <Pill variant="info">VERIFIED</Pill>
                    </div>

                    <div className="markdown-body text-[13.5px]!">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          pre({ children }) {
                            if (
                              isValidElement(children) &&
                              children.type === "code"
                            ) {
                              const { className, children: codeChildren } =
                                children.props;
                              const match = /language-(\w+)/.exec(
                                className || "",
                              );
                              const codeText = String(
                                codeChildren ?? "",
                              ).replace(/\n$/, "");
                              return (
                                <div className="my-3">
                                  <CodeBlock
                                    code={codeText}
                                    language={match ? match[1] : "text"}
                                  />
                                </div>
                              );
                            }
                            return <pre>{children}</pre>;
                          },
                          code({ className, children, ...props }) {
                            return (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          },
                          a({ href, children, ...props }) {
                            return (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                {...props}
                              >
                                {children}
                              </a>
                            );
                          },
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </CornerBrackets>

                {/* Message action bar */}
                <div className="mt-1.5 flex items-center gap-2.5 px-1">
                  <IconButton
                    icon={copied ? Check : Copy}
                    label={copied ? "Copied response" : "Copy response"}
                    size="sm"
                    variant="ghost"
                    pressed={copied}
                    onClick={handleCopyMessage}
                  />
                  <span className="text-[10px] uppercase tracking-[1.4px] text-text-secondary">
                    {copied ? "COPIED TO CLIPBOARD" : "COPY"}
                  </span>
                  {message.createdAt && (
                    <span className="ml-auto text-[10px] tracking-[1px] text-text-muted">
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
