
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Inbox,
  Send,
  Plus,
  RefreshCw,
  Mail,
  MailOpen,
  ArrowLeft,
  Search,
  X,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const API_URL = "http://localhost:8000";

type Recipient = {
  id: string;
  full_name: string;
  role: string;
};

type CampusMessage = {
  id: number;
  sender_user_id: string;
  sender_name: string;
  sender_role: string;
  recipient_user_id: string;
  recipient_name: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  read_at?: string | null;
};

type Mailbox = "inbox" | "sent";

export default function CampusMessagesPage() {
  const [mailbox, setMailbox] = useState<Mailbox>("inbox");
  const [messages, setMessages] = useState<CampusMessage[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [selectedMessage, setSelectedMessage] =
    useState<CampusMessage | null>(null);

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showCompose, setShowCompose] = useState(false);

  const [search, setSearch] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [subject, setSubject] = useState("");
  const [messageText, setMessageText] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRecipients = useCallback(async () => {
    const response = await apiFetch(
      `${API_URL}/api/campus/message-recipients`
    );

    if (!response.ok) {
      throw new Error("Unable to load message recipients.");
    }

    const data = await response.json();
    setRecipients(data.recipients || []);
  }, []);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/messages?mailbox=${mailbox}`
      );

      if (!response.ok) {
        throw new Error("Unable to load your messages.");
      }

      const data = await response.json();
      setMessages(data.messages || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [mailbox]);

  useEffect(() => {
    loadRecipients().catch((err) => {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load recipients."
      );
    });
  }, [loadRecipients]);

  useEffect(() => {
    loadMessages();
    setSelectedMessage(null);
  }, [loadMessages]);

  async function openMessage(item: CampusMessage) {
    setError("");

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/messages/${item.id}`
      );

      if (!response.ok) {
        throw new Error("Unable to open this message.");
      }

      const data = await response.json();
      setSelectedMessage(data.message);

      setMessages((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? { ...current, status: "read" }
            : current
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to open message."
      );
    }
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!recipientId || !subject.trim() || !messageText.trim()) {
      setError("Please complete all message fields.");
      return;
    }

    setSending(true);

    try {
      const response = await apiFetch(`${API_URL}/api/campus/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipient_user_id: recipientId,
          subject: subject.trim(),
          message: messageText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Message could not be sent.");
      }

      setSuccess("Your message was sent successfully.");
      setSubject("");
      setMessageText("");
      setRecipientId("");
      setShowCompose(false);

      if (mailbox === "sent") {
        await loadMessages();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send message."
      );
    } finally {
      setSending(false);
    }
  }

  const unreadCount = messages.filter(
    (item) => item.status === "unread"
  ).length;

  const filteredMessages = messages.filter((item) => {
    const otherPerson =
      mailbox === "inbox" ? item.sender_name : item.recipient_name;

    const query = search.toLowerCase();

    return (
      item.subject.toLowerCase().includes(query) ||
      item.message.toLowerCase().includes(query) ||
      otherPerson.toLowerCase().includes(query)
    );
  });

  function formatDate(date: string) {
    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <MessageSquare size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Campus Messages
              </h1>
              <p className="text-sm text-muted-foreground">
                Private communication within your campus
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setError("");
              setSuccess("");
              loadMessages();
              loadRecipients();
            }}
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowCompose(true);
              setSelectedMessage(null);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            Compose
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total messages</span>
            <Mail size={19} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold">{messages.length}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Unread messages</span>
            <MailOpen size={19} className="text-orange-500" />
          </div>
          <p className="mt-2 text-2xl font-bold">{unreadCount}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Available recipients</span>
            <MessageSquare size={19} className="text-green-600" />
          </div>
          <p className="mt-2 text-2xl font-bold">{recipients.length}</p>
        </div>
      </div>

      <div className="grid min-h-[540px] grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-2 rounded-xl border bg-card p-3">
          <button
            onClick={() => {
              setMailbox("inbox");
              setSelectedMessage(null);
              setShowCompose(false);
            }}
            className={`flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-medium ${
              mailbox === "inbox"
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                : "hover:bg-muted"
            }`}
          >
            <span className="flex items-center gap-3">
              <Inbox size={18} />
              Inbox
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setMailbox("sent");
              setSelectedMessage(null);
              setShowCompose(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium ${
              mailbox === "sent"
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                : "hover:bg-muted"
            }`}
          >
            <Send size={18} />
            Sent messages
          </button>

          <div className="mt-5 border-t pt-4">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Messaging
            </p>
            <p className="px-3 pt-2 text-xs leading-5 text-muted-foreground">
              Students and teachers can communicate through the campus messaging system. Admins can provide campus support.
            </p>
          </div>
        </aside>

        <section className="min-w-0 overflow-hidden rounded-xl border bg-card">
          {showCompose ? (
            <div className="p-5">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">New message</h2>
                  <p className="text-sm text-muted-foreground">
                    Send a private campus message
                  </p>
                </div>
                <button
                  onClick={() => setShowCompose(false)}
                  className="rounded-lg p-2 hover:bg-muted"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={sendMessage} className="max-w-2xl space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Recipient</label>
                  <select
                    value={recipientId}
                    onChange={(event) => setRecipientId(event.target.value)}
                    required
                    className="w-full rounded-lg border bg-background px-3 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">Choose a recipient</option>
                    {recipients.map((recipient) => (
                      <option key={recipient.id} value={recipient.id}>
                        {recipient.full_name} ({recipient.role})
                      </option>
                    ))}
                  </select>

                  {recipients.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No permitted recipients are currently available.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <input
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    placeholder="Enter message subject"
                    maxLength={180}
                    required
                    className="w-full rounded-lg border bg-background px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Message</label>
                  <textarea
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    placeholder="Write your message here..."
                    rows={8}
                    maxLength={12000}
                    required
                    className="w-full resize-y rounded-lg border bg-background px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />
                  <p className="text-right text-xs text-muted-foreground">
                    {messageText.length}/12000
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={sending || recipients.length === 0}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Send size={17} />
                  )}
                  {sending ? "Sending..." : "Send message"}
                </button>
              </form>
            </div>
          ) : selectedMessage ? (
            <div className="p-5">
              <button
                onClick={() => setSelectedMessage(null)}
                className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft size={17} />
                Back to {mailbox}
              </button>

              <div className="border-b pb-5">
                <h2 className="text-xl font-bold">
                  {selectedMessage.subject}
                </h2>

                <div className="mt-4 space-y-1 text-sm">
                  <p>
                    <span className="text-muted-foreground">
                      From:{" "}
                    </span>
                    <span className="font-medium">
                      {selectedMessage.sender_name}
                    </span>
                    <span className="ml-2 rounded-full bg-muted px-2 py-1 text-xs capitalize">
                      {selectedMessage.sender_role}
                    </span>
                  </p>

                  <p>
                    <span className="text-muted-foreground">
                      To:{" "}
                    </span>
                    <span className="font-medium">
                      {selectedMessage.recipient_name}
                    </span>
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {formatDate(selectedMessage.created_at)}
                  </p>
                </div>
              </div>

              <div className="whitespace-pre-wrap py-6 text-sm leading-7">
                {selectedMessage.message}
              </div>

              <div className="border-t pt-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    selectedMessage.status === "unread"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {selectedMessage.status}
                </span>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col justify-between gap-3 border-b p-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold capitalize">{mailbox}</h2>
                  <p className="text-xs text-muted-foreground">
                    {filteredMessages.length} message(s)
                  </p>
                </div>

                <div className="relative w-full sm:max-w-xs">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search messages..."
                    className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {loading ? (
                <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 text-muted-foreground">
                  <Loader2 size={28} className="animate-spin" />
                  <p className="text-sm">Loading messages...</p>
                </div>
              ) : filteredMessages.length === 0 ? (
                <div className="flex min-h-[350px] flex-col items-center justify-center p-6 text-center">
                  <div className="rounded-full bg-muted p-5">
                    <Mail size={30} className="text-muted-foreground" />
                  </div>
                  <h3 className="mt-4 font-semibold">
                    No messages found
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    {search
                      ? "Try a different search term."
                      : mailbox === "inbox"
                        ? "Your inbox is empty. New campus messages will appear here."
                        : "Messages you send will appear here."}
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredMessages.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => openMessage(item)}
                      className="flex w-full gap-3 p-4 text-left transition-colors hover:bg-muted/60"
                    >
                      <div className="mt-1 rounded-full bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {item.status === "unread" && mailbox === "inbox" ? (
                          <Mail size={18} />
                        ) : (
                          <MailOpen size={18} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col justify-between gap-1 sm:flex-row">
                          <p
                            className={`truncate text-sm ${
                              item.status === "unread" && mailbox === "inbox"
                                ? "font-bold"
                                : "font-medium"
                            }`}
                          >
                            {mailbox === "inbox"
                              ? item.sender_name
                              : `To: ${item.recipient_name}`}
                          </p>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {formatDate(item.created_at)}
                          </span>
                        </div>

                        <p
                          className={`mt-1 truncate text-sm ${
                            item.status === "unread" && mailbox === "inbox"
                              ? "font-semibold"
                              : ""
                          }`}
                        >
                          {item.subject}
                        </p>

                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {item.message}
                        </p>
                      </div>

                      {item.status === "unread" && mailbox === "inbox" && (
                        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
