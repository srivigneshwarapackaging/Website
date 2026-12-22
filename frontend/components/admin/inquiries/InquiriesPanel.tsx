"use client";

// Component styles only. Astryx's reset.css is left out on purpose: it restyles the whole page.
import "@astryxdesign/core/astryx.css";

import { useLayoutEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table, pixel, proportional, type TableColumn } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Theme } from "@astryxdesign/core/theme";
import { VStack } from "@astryxdesign/core/VStack";
import { showAdminToast } from "@/components/admin/AdminToast";
import { adminTheme } from "./adminTheme";

export type Inquiry = {
  _id: string;
  name: string;
  email: string;
  message: string;
  ply?: string;
  attachmentName?: string;
  status?: string;
  date?: string;
};

type StatusFilter = "all" | "new" | "resolved";

const isResolved = (inquiry: Inquiry) => inquiry.status === "resolved";

const formatBox = (ply?: string) =>
  ply ? (ply === "diecut" ? "Die-cut" : `${ply}-ply`) : "–";

const formatDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

function Customer({ inquiry }: { inquiry: Inquiry }) {
  return (
    <VStack gap={0.5} hAlign="start">
      <Text weight="semibold" wordBreak="break-word">
        {inquiry.name}
      </Text>
      <Link href={`mailto:${inquiry.email}`} type="supporting">
        {inquiry.email}
      </Link>
    </VStack>
  );
}

function Message({ inquiry }: { inquiry: Inquiry }) {
  return (
    <VStack gap={1}>
      <Text wordBreak="break-word">{inquiry.message}</Text>
      {inquiry.attachmentName && (
        <Text type="supporting" color="secondary" wordBreak="break-all">
          Attachment: {inquiry.attachmentName}
        </Text>
      )}
    </VStack>
  );
}

function Status({ inquiry }: { inquiry: Inquiry }) {
  const label = isResolved(inquiry) ? "Resolved" : "New";
  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={isResolved(inquiry) ? "neutral" : "accent"} label={label} aria-hidden />
      <Text>{label}</Text>
    </HStack>
  );
}

export function InquiriesPanel({
  inquiries,
  isLoading,
  onChanged,
}: {
  inquiries: Inquiry[];
  isLoading: boolean;
  onChanged: () => Promise<unknown>;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Inquiry | null>(null);

  // An outermost Theme also marks <html>, which would restyle the whole admin shell.
  // Its own wrapper carries the same marks, so drop them from <html>.
  useLayoutEffect(() => {
    document.documentElement.removeAttribute("data-astryx-theme");
    document.documentElement.removeAttribute("data-theme");
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter(
      (i) =>
        (filter === "all" || isResolved(i) === (filter === "resolved")) &&
        [i.name, i.email, i.message].some((field) => field?.toLowerCase().includes(q))
    );
  }, [inquiries, query, filter]);

  const run = async (inquiry: Inquiry, url: string, method: string, done: string, failed: string) => {
    setPendingId(inquiry._id);
    try {
      const res = await fetch(url, { method });
      if (!res.ok) throw new Error(`${method} failed with ${res.status}`);
      await onChanged();
      showAdminToast(done);
    } catch {
      showAdminToast(failed, "error");
    } finally {
      setPendingId(null);
    }
  };

  const toggleStatus = (inquiry: Inquiry) => {
    const status = isResolved(inquiry) ? "new" : "resolved";
    return run(
      inquiry,
      `/api/admin/update-inquiry-status?id=${inquiry._id}&status=${status}`,
      "PATCH",
      status === "resolved" ? "Inquiry resolved" : "Inquiry re-opened",
      "Could not update the inquiry. Try again."
    );
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    await run(
      toDelete,
      `/api/admin/delete-message?id=${toDelete._id}`,
      "DELETE",
      "Inquiry deleted",
      "Could not delete the inquiry. Try again."
    );
    setToDelete(null);
  };

  const renderActions = (inquiry: Inquiry) => (
    <HStack gap={2}>
      <Button
        size="sm"
        label={isResolved(inquiry) ? "Re-open" : "Resolve"}
        aria-label={`${isResolved(inquiry) ? "Re-open" : "Resolve"} inquiry from ${inquiry.name}`}
        isLoading={pendingId === inquiry._id && !toDelete}
        isDisabled={pendingId !== null && pendingId !== inquiry._id}
        onClick={() => toggleStatus(inquiry)}
      />
      <Button
        size="sm"
        variant="ghost"
        isIconOnly
        label={`Delete inquiry from ${inquiry.name}`}
        icon={<Trash2 size={16} aria-hidden />}
        isDisabled={pendingId !== null}
        onClick={() => setToDelete(inquiry)}
      />
    </HStack>
  );

  const columns: TableColumn<Inquiry>[] = [
    {
      key: "name",
      header: "Customer",
      width: proportional(2, { minWidth: 180 }),
      renderCell: (i) => <Customer inquiry={i} />,
    },
    {
      key: "message",
      header: "Message",
      width: proportional(3, { minWidth: 200 }),
      renderCell: (i) => <Message inquiry={i} />,
    },
    { key: "ply", header: "Box", width: pixel(80), renderCell: (i) => <Text>{formatBox(i.ply)}</Text> },
    { key: "status", header: "Status", width: pixel(110), renderCell: (i) => <Status inquiry={i} /> },
    {
      key: "date",
      header: "Received",
      width: pixel(120),
      renderCell: (i) => <Text hasTabularNumbers>{formatDate(i.date)}</Text>,
    },
    { key: "actions", header: "Actions", width: pixel(150), renderCell: renderActions },
  ];

  const isFiltered = query.trim() !== "" || filter !== "all";
  const emptyState = isFiltered ? (
    <EmptyState
      title="No matching inquiries"
      description="Try another search or status."
      actions={
        <Button
          label="Clear filters"
          onClick={() => {
            setQuery("");
            setFilter("all");
          }}
        />
      }
    />
  ) : (
    <EmptyState title="No inquiries yet" description="Messages from the contact form appear here." />
  );

  return (
    <Theme theme={adminTheme} mode="dark">
      <VStack gap={4}>
        <HStack gap={3} wrap="wrap" vAlign="center" hAlign="between">
          <TextInput
            type="search"
            label="Search inquiries"
            isLabelHidden
            placeholder="Search name, email or message"
            startIcon="search"
            hasClear
            width="min(100%, 320px)"
            value={query}
            onChange={setQuery}
          />
          <SegmentedControl
            label="Filter by status"
            value={filter}
            onChange={(value) => setFilter(value as StatusFilter)}
          >
            <SegmentedControlItem value="all" label="All" />
            <SegmentedControlItem value="new" label="New" />
            <SegmentedControlItem value="resolved" label="Resolved" />
          </SegmentedControl>
        </HStack>

        {isLoading ? (
          <Text color="secondary">Loading inquiries…</Text>
        ) : visible.length === 0 ? (
          <Card>{emptyState}</Card>
        ) : (
          <>
            {/* The table needs about 840px beside the sidebar; narrower screens get the list. */}
            <div className="hidden xl:block">
              <Card padding={0}>
                <Table data={visible} columns={columns} idKey="_id" verticalAlign="top" hasHover />
              </Card>
            </div>
            <div className="xl:hidden">
              <Card padding={0}>
                <List hasDividers>
                  {visible.map((i) => (
                    <ListItem
                      key={i._id}
                      align="start"
                      label={
                        <HStack gap={3} hAlign="between" vAlign="start" wrap="wrap">
                          <Customer inquiry={i} />
                          <Status inquiry={i} />
                        </HStack>
                      }
                      description={
                        <VStack gap={3} paddingBlockStart={2}>
                          <Message inquiry={i} />
                          <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
                            <Text type="supporting" color="secondary">
                              {[i.ply && formatBox(i.ply), formatDate(i.date)].filter(Boolean).join(", ")}
                            </Text>
                            {renderActions(i)}
                          </HStack>
                        </VStack>
                      }
                    />
                  ))}
                </List>
              </Card>
            </div>
          </>
        )}
      </VStack>

      <AlertDialog
        isOpen={toDelete !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen && pendingId === null) setToDelete(null);
        }}
        title="Delete this inquiry?"
        description={`The message from ${toDelete?.name ?? "this customer"} will be permanently deleted. This can't be undone.`}
        actionLabel="Delete inquiry"
        isActionLoading={pendingId !== null}
        onAction={confirmDelete}
      />
    </Theme>
  );
}
