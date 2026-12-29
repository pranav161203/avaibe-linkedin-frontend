import { toast } from "sonner";
import { Ban, CheckCircle2, Ellipsis, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth";
import type { DecisionStatus } from "@/lib/api";
import { useSaveDecision } from "@/pages/suggestions/queries";

/** Mark a suggestion done or not for us, or Restore once decided. Most suggestions move to Tracking by themselves (a
 * post saved from an idea, later posts that follow it, a gap that closed), so they only get a small menu; `manual` ones
 * the app cannot see (page set-up on LinkedIn, ideas that aren't posts) get a visible Mark as done. Only records the
 * team's decision; nothing is changed on LinkedIn. Admins and the owner only. */
export function DecisionButtons({
  accountId,
  k,
  title,
  area,
  status,
  manual = false,
}: {
  accountId: number;
  k: string;
  title: string;
  area: string;
  status?: DecisionStatus;
  manual?: boolean;
}) {
  const auth = useAuth();
  const decide = useSaveDecision(accountId);
  if (!auth.can("admin")) return null;
  const set = (s: DecisionStatus | null, msg: string) =>
    decide.mutate(
      { key: k, status: s, title, area },
      {
        onSuccess: () => toast.success(msg),
        onError: (e) => toast.error(e.message),
      },
    );

  if (status)
    return (
      <Button
        size="sm"
        variant="ghost"
        disabled={decide.isPending}
        onClick={() => set(null, "Back in the list")}
      >
        <Undo2 /> Restore
      </Button>
    );
  const done = () => set("implemented", "Moved to Tracking");
  return (
    <>
      {manual && (
        <Button
          size="sm"
          variant="outline"
          disabled={decide.isPending}
          onClick={done}
        >
          <CheckCircle2 /> Mark as done
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`More for “${title}”`}
              disabled={decide.isPending}
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {!manual && (
            <DropdownMenuItem onClick={done}>
              <CheckCircle2 /> Mark as done
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={() =>
              set("not_implemented", "Moved to Tracking as not for us")
            }
          >
            <Ban /> Not for us
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
